-- Additive integration metadata. The original lead and business status remain authoritative.
create table public.aroundhome_control (
  id integer primary key check (id = 1),
  halted boolean not null default false,
  pilot_count_mode text check (pilot_count_mode in ('attempted', 'accepted')),
  pilot_limit integer not null default 100 check (pilot_limit between 1 and 100)
);
insert into public.aroundhome_control (id) values (1);
alter table public.aroundhome_control enable row level security;

DO $$
declare t text;
begin
  foreach t in array array['solar_anfragen','waermepumpen_anfragen','energieberatung_anfragen'] loop
    execute format('alter table public.%I
      add column submission_key uuid unique,
      add column submission_hash text,
      add column form_version text,
      add column aroundhome_answers jsonb,
      add column aroundhome_consent boolean not null default false,
      add column aroundhome_consent_at timestamptz,
      add column aroundhome_consent_version text,
      add column aroundhome_consent_text text,
      add column aroundhome_revoked_at timestamptz,
      add column recipient text not null default ''internal'' check (recipient in (''internal'',''aroundhome'',''other'')),
      add column aroundhome_status text check (aroundhome_status in (''pending'',''processing'',''submitted'',''rejected'',''retry_pending'',''failed'')),
      add column aroundhome_uuid text check (aroundhome_uuid ~ ''^[a-f0-9]{32}$''),
      add column aroundhome_attempts integer not null default 0 check (aroundhome_attempts between 0 and 3),
      add column aroundhome_next_attempt_at timestamptz,
      add column aroundhome_attempt_token uuid,
      add column aroundhome_claimed_at timestamptz,
      add column aroundhome_started_at timestamptz,
      add column aroundhome_submitted_at timestamptz,
      add column aroundhome_error text,
      add column aroundhome_http_status integer,
      add column aroundhome_error_code integer check (aroundhome_error_code between 1 and 6),
      add column aroundhome_is_test boolean not null default false,
      add column aroundhome_pilot_reserved boolean not null default false,
      add constraint aroundhome_consent_evidence check (not aroundhome_consent or
        (aroundhome_consent_at is not null and aroundhome_consent_version is not null and aroundhome_consent_text is not null)),
      add constraint aroundhome_recipient_consent check (recipient <> ''aroundhome'' or aroundhome_consent),
      add constraint aroundhome_success_evidence check (aroundhome_status is distinct from ''submitted'' or
        (aroundhome_uuid is not null and aroundhome_submitted_at is not null))', t);
    execute format('create index on public.%I (aroundhome_next_attempt_at, created_at) where aroundhome_status in (''pending'', ''retry_pending'')',t);
  end loop;
end $$;

create function public.aroundhome_table(p_table text) returns text
language plpgsql immutable set search_path = public as $$
begin
  if p_table not in ('solar_anfragen','waermepumpen_anfragen','energieberatung_anfragen') then raise exception 'Invalid lead table'; end if;
  return p_table;
end $$;

-- Protection includes direct updates in the dashboard. Consent evidence and idempotency
-- identity are immutable; withdrawal has a separate timestamp.
create function public.aroundhome_guard() returns trigger language plpgsql set search_path = public as $$
begin
  if old.aroundhome_consent is false and new.aroundhome_consent is true then
    raise exception 'Consent cannot be added to an existing inquiry';
  end if;
  if old.submission_key is not null and (
      new.submission_key is distinct from old.submission_key or new.submission_hash is distinct from old.submission_hash or
      new.aroundhome_consent_at is distinct from old.aroundhome_consent_at or
      new.aroundhome_consent_version is distinct from old.aroundhome_consent_version or
      new.aroundhome_consent_text is distinct from old.aroundhome_consent_text) then raise exception 'Immutable consent/submission evidence'; end if;
  if old.recipient = 'aroundhome' and (
    new.email is distinct from old.email or new.telefon is distinct from old.telefon or
    new.vorname is distinct from old.vorname or new.nachname is distinct from old.nachname or
    new.plz is distinct from old.plz or new.strasse is distinct from old.strasse or new.ort is distinct from old.ort or
    new.aroundhome_answers is distinct from old.aroundhome_answers or new.form_version is distinct from old.form_version or
    new.created_at is distinct from old.created_at or new.aroundhome_is_test is distinct from old.aroundhome_is_test) then
    raise exception 'Reserved inquiry input is immutable';
  end if;
  if old.aroundhome_revoked_at is not null and new.aroundhome_revoked_at is distinct from old.aroundhome_revoked_at then raise exception 'Withdrawal cannot be removed'; end if;
  if old.recipient = 'aroundhome' and new.recipient <> 'aroundhome' then raise exception 'Exclusive Aroundhome lead'; end if;
  if new.recipient = 'aroundhome' and new.status = 'vermittelt' and new.aroundhome_status is distinct from 'submitted' then raise exception 'Reserved Aroundhome lead'; end if;
  if old.aroundhome_uuid is not null and (new.aroundhome_uuid is distinct from old.aroundhome_uuid or new.aroundhome_status is distinct from 'submitted') then raise exception 'Submitted inquiry is immutable'; end if;
  if new.aroundhome_revoked_at is not null and new.aroundhome_status in ('pending','retry_pending') then
    new.aroundhome_status := 'failed'; new.aroundhome_error := 'consent_revoked';
  end if;
  return new;
end $$;
DO $$ declare t text; begin
  foreach t in array array['solar_anfragen','waermepumpen_anfragen','energieberatung_anfragen'] loop
    execute format('create trigger aroundhome_guard before update on public.%I for each row execute function public.aroundhome_guard()',t);
  end loop;
end $$;

create function public.aroundhome_claim(p_table text, p_id uuid, p_test boolean default false) returns jsonb
language plpgsql security invoker set search_path = public as $$
declare lead jsonb; token uuid := gen_random_uuid();
begin
  perform public.aroundhome_table(p_table);
  if (select halted from public.aroundhome_control where id=1) then return null; end if;
  execute format('select to_jsonb(t) from public.%I t where id=$1 for update',p_table) into lead using p_id;
  if lead is null then return null; end if;
  -- A stale claim which never began HTTP can be recovered; a started request cannot.
  if lead->> 'aroundhome_status' = 'processing' and (lead->>'aroundhome_claimed_at')::timestamptz < now()-interval '5 minutes' then
    if lead->>'aroundhome_started_at' is not null then
      execute format('update public.%I set aroundhome_status=''failed'',aroundhome_error=''stale_request_outcome_unknown'' where id=$1',p_table) using p_id;
      return null;
    end if;
    execute format('update public.%I set aroundhome_status=''pending'' where id=$1',p_table) using p_id;
    lead := jsonb_set(lead,'{aroundhome_status}','"pending"');
  end if;
  if lead->>'aroundhome_status' not in ('pending','retry_pending') or lead->>'aroundhome_status' is null then return null; end if;
  if (lead->>'aroundhome_is_test')::boolean <> p_test then return null; end if;
  if lead->>'aroundhome_next_attempt_at' is not null and (lead->>'aroundhome_next_attempt_at')::timestamptz > now() then return null; end if;
  if (lead->>'aroundhome_consent')::boolean is not true or lead->>'aroundhome_revoked_at' is not null or
      lead->>'recipient' <> 'aroundhome' or lead->>'status'='vermittelt' or lead->>'aroundhome_uuid' is not null or
      (lead->>'created_at')::timestamptz < now()-interval '14 days' or (lead->>'created_at')::timestamptz > now() or
      (lead->>'aroundhome_attempts')::integer >= 3 then
    execute format('update public.%I set aroundhome_status=''failed'',aroundhome_error=''ineligible'' where id=$1',p_table) using p_id;
    return null;
  end if;
  execute format('update public.%I t set aroundhome_status=''processing'',aroundhome_attempt_token=$2,aroundhome_claimed_at=now(),aroundhome_started_at=null where id=$1 returning to_jsonb(t)',p_table) into lead using p_id,token;
  return lead;
end $$;

-- Recheck gates under row lock immediately before beginning HTTP. Serializes the
-- shared 100-lead limit across all three categories, even across deployments.
create function public.aroundhome_start(p_table text,p_id uuid,p_token uuid,p_consent_version text,p_consent_text text,p_form_version text,p_test boolean default false) returns boolean
language plpgsql security invoker set search_path = public as $$
declare lead jsonb; control public.aroundhome_control; occupied bigint;
begin
  perform public.aroundhome_table(p_table);
  perform pg_advisory_xact_lock(81730586);
  select * into control from public.aroundhome_control where id=1 for update;
  execute format('select to_jsonb(t) from public.%I t where id=$1 for update',p_table) into lead using p_id;
  if lead is null or lead->>'aroundhome_status' <> 'processing' or lead->>'aroundhome_attempt_token' is distinct from p_token::text or lead->>'aroundhome_started_at' is not null then return false; end if;
  if control.halted or (lead->>'aroundhome_is_test')::boolean <> p_test or
    (p_test and lead->>'email' <> 'test@aroundhome.de') or
    (lead->>'aroundhome_consent')::boolean is not true or lead->>'aroundhome_revoked_at' is not null or
    lead->>'aroundhome_consent_version' is distinct from p_consent_version or lead->>'aroundhome_consent_text' is distinct from p_consent_text or
    (lead->>'aroundhome_consent_at')::timestamptz > now() or (lead->>'aroundhome_consent_at')::timestamptz < (lead->>'created_at')::timestamptz-interval '1 second' or
    lead->>'form_version' is distinct from p_form_version or lead->>'recipient' <> 'aroundhome' or lead->>'status'='vermittelt' or
    (lead->>'created_at')::timestamptz < now()-interval '14 days' or (lead->>'created_at')::timestamptz > now() or
    (lead->>'aroundhome_attempts')::integer >= 3 then
    execute format('update public.%I set aroundhome_status=''failed'',aroundhome_error=''preflight_ineligible'' where id=$1',p_table) using p_id;
    return false;
  end if;
  if not p_test then
    select count(*) into occupied from (
      select id from public.solar_anfragen where aroundhome_pilot_reserved and not aroundhome_is_test
      union all select id from public.waermepumpen_anfragen where aroundhome_pilot_reserved and not aroundhome_is_test
      union all select id from public.energieberatung_anfragen where aroundhome_pilot_reserved and not aroundhome_is_test
    ) slots;
    if control.pilot_count_mode is null or (not (lead->>'aroundhome_pilot_reserved')::boolean and occupied >= control.pilot_limit) then
      execute format('update public.%I set aroundhome_status=''pending'',aroundhome_error=''pilot_not_released_or_full'' where id=$1',p_table) using p_id;
      return false;
    end if;
  end if;
  execute format('update public.%I set aroundhome_started_at=now(),aroundhome_attempts=aroundhome_attempts+1,aroundhome_pilot_reserved=not $2 where id=$1',p_table) using p_id,p_test;
  return true;
end $$;

create function public.aroundhome_finish(p_table text,p_id uuid,p_token uuid,p_kind text,p_reason text default null,p_uuid text default null,p_http integer default null,p_code integer default null) returns boolean
language plpgsql security invoker set search_path = public as $$
declare lead jsonb; state text; next_at timestamptz; release_slot boolean := false;
begin
  perform public.aroundhome_table(p_table);
  perform pg_advisory_xact_lock(81730586);
  if p_kind not in ('submitted','rejected','failed','retry','ambiguous','auth') then raise exception 'Invalid result'; end if;
  if p_reason is not null and p_reason !~ '^[a-z_]{1,80}$' then raise exception 'Unsafe error reason'; end if;
  execute format('select to_jsonb(t) from public.%I t where id=$1 for update',p_table) into lead using p_id;
  if lead is null or lead->>'aroundhome_attempt_token' is distinct from p_token::text then return false; end if;
  if lead->>'aroundhome_status'='submitted' then return p_kind='submitted' and lead->>'aroundhome_uuid'=p_uuid; end if;
  if lead->>'aroundhome_status' <> 'processing' then return false; end if;
  if p_kind in ('submitted','rejected','retry','auth') and lead->>'aroundhome_started_at' is null then raise exception 'HTTP result without persisted start'; end if;
  if p_kind='submitted' and (p_uuid is null or p_uuid !~ '^[a-f0-9]{32}$') then raise exception 'Invalid inquiry UUID'; end if;
  state := case p_kind when 'submitted' then 'submitted' when 'rejected' then 'rejected' when 'retry' then case when (lead->>'aroundhome_attempts')::integer < 3 then 'retry_pending' else 'failed' end else 'failed' end;
  if state='retry_pending' then next_at := now()+make_interval(days => (lead->>'aroundhome_attempts')::integer); end if;
  release_slot := (select pilot_count_mode='accepted' from public.aroundhome_control where id=1)
    and (p_kind in ('rejected','auth') or (p_kind='failed' and p_http in (400,415)) or (p_kind='retry' and state='failed'));
  execute format('update public.%I set aroundhome_status=$2,aroundhome_uuid=$3,aroundhome_submitted_at=case when $2=''submitted'' then now() else null end,aroundhome_error=$4,aroundhome_http_status=$5,aroundhome_error_code=$6,aroundhome_next_attempt_at=$7,aroundhome_pilot_reserved=case when $8 then false else aroundhome_pilot_reserved end where id=$1',p_table)
    using p_id,state,p_uuid,p_reason,p_http,p_code,next_at,coalesce(release_slot,false);
  if p_kind='auth' then update public.aroundhome_control set halted=true where id=1; end if;
  return true;
end $$;

-- No anonymous/authenticated access to integration control or RPCs.
revoke all on public.aroundhome_control from public, anon, authenticated;
grant all on public.aroundhome_control to service_role;
grant select, insert, update on public.solar_anfragen,public.waermepumpen_anfragen,public.energieberatung_anfragen to service_role;
revoke all on function public.aroundhome_table(text), public.aroundhome_guard(),public.aroundhome_claim(text,uuid,boolean),public.aroundhome_start(text,uuid,uuid,text,text,text,boolean),public.aroundhome_finish(text,uuid,uuid,text,text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.aroundhome_table(text),public.aroundhome_claim(text,uuid,boolean),public.aroundhome_start(text,uuid,uuid,text,text,text,boolean),public.aroundhome_finish(text,uuid,uuid,text,text,text,integer,integer) to service_role;
