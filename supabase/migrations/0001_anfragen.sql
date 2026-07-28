-- GrünCheck — Formular-Absendungen
-- Eine Tabelle pro Kategorie: Photovoltaik, Wärmepumpe, Energieberatung.
--
-- Spaltennamen entsprechen exakt dem Insert-Mapping in src/pages/api/anfrage-*.ts.
--
-- Die Auswahlfelder sind bewusst als `text` ohne Wert-CHECK angelegt: Antwortoptionen
-- ändern sich im Marketing-Alltag, und eine vergessene Migration würde sonst echte
-- Anfragen von der DB abweisen. Die erlaubten Werte stehen als COMMENT an der Spalte,
-- validiert wird serverseitig in src/lib/anfrage-validation.ts.

-- ── Photovoltaik ─────────────────────────────────────────────────────────────

create table public.solar_anfragen (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  referenz_nummer        text not null,

  -- Kategorie-spezifisch (Schritte 1-9 des Formulars)
  dachtyp                text not null,
  dacheindeckung         text not null,
  ausrichtung            text not null,
  dachflaeche            text not null,
  jahresverbrauch        text not null,
  batteriespeicher       text not null,
  elektroauto            text not null,
  zeitplan               text not null,
  eigenheim              text not null,

  -- Kontaktdaten
  plz                    text not null check (plz ~ '^[0-9]{5}$'),
  anrede                 text not null,
  vorname                text not null,
  nachname               text not null,
  email                  text not null check (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  telefon                text not null,
  strasse                text not null,
  ort                    text not null,

  -- DSGVO-Nachweis: nur eingewilligte Anfragen dürfen gespeichert werden
  datenschutz_akzeptiert boolean not null check (datenschutz_akzeptiert),

  -- Bearbeitungsstand, direkt im Supabase-Dashboard pflegbar
  status                 text not null default 'neu'
                           check (status in ('neu', 'kontaktiert', 'vermittelt', 'abgelehnt'))
);

comment on table public.solar_anfragen is
  'Anfragen aus dem Photovoltaik-Formular (/anfrage-photovoltaik). Enthält personenbezogene Daten — Zugriff nur über den Service-Role-Key.';
comment on column public.solar_anfragen.referenz_nummer is
  'Im Client erzeugt (Format GC-XXXXX). Bewusst NICHT unique: eine Kollision wäre kosmetisch, eine unique-Verletzung ein verlorener Lead.';
comment on column public.solar_anfragen.dachtyp is 'satteldach | flachdach | pultdach | walmdach | sonstiges';
comment on column public.solar_anfragen.dacheindeckung is 'ziegel | bitumen | blech | asbest | sonstiges';
comment on column public.solar_anfragen.ausrichtung is 'sued | ost-west | nord | unbekannt';
comment on column public.solar_anfragen.dachflaeche is 'unter-30 | 30-60 | ueber-60 | unsicher (m²)';
comment on column public.solar_anfragen.jahresverbrauch is 'unter-3000 | 3000-5000 | 5000-8000 | ueber-8000 (kWh)';
comment on column public.solar_anfragen.batteriespeicher is 'ja | nein | beratung';
comment on column public.solar_anfragen.elektroauto is 'ja | nein | geplant';
comment on column public.solar_anfragen.zeitplan is 'sofort | 3-6-monate | 6-12-monate | nur-info';
comment on column public.solar_anfragen.eigenheim is 'ja | nein';
comment on column public.solar_anfragen.anrede is 'Herr | Frau | Divers';

create index solar_anfragen_created_at_idx on public.solar_anfragen (created_at desc);
create index solar_anfragen_referenz_nummer_idx on public.solar_anfragen (referenz_nummer);

-- ── Wärmepumpe ───────────────────────────────────────────────────────────────

create table public.waermepumpen_anfragen (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  referenz_nummer        text not null,

  -- Kategorie-spezifisch (Schritte 1-8 des Formulars)
  aktuelle_heizung       text not null,
  hausart                text not null,
  baujahr                text not null,
  beheizungsflaeche      text not null,
  warmwasser             text not null,
  heizsystem             text not null,
  zeitplan               text not null,
  eigenheim              text not null,

  -- Kontaktdaten
  plz                    text not null check (plz ~ '^[0-9]{5}$'),
  anrede                 text not null,
  vorname                text not null,
  nachname               text not null,
  email                  text not null check (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  telefon                text not null,
  strasse                text not null,
  ort                    text not null,

  datenschutz_akzeptiert boolean not null check (datenschutz_akzeptiert),

  status                 text not null default 'neu'
                           check (status in ('neu', 'kontaktiert', 'vermittelt', 'abgelehnt'))
);

comment on table public.waermepumpen_anfragen is
  'Anfragen aus dem Wärmepumpen-Formular (/anfrage-waermepumpe). Enthält personenbezogene Daten — Zugriff nur über den Service-Role-Key.';
comment on column public.waermepumpen_anfragen.referenz_nummer is
  'Im Client erzeugt (Format GC-XXXXX). Bewusst NICHT unique.';
comment on column public.waermepumpen_anfragen.aktuelle_heizung is 'gas | oel | strom | fernwaerme | sonstiges';
comment on column public.waermepumpen_anfragen.hausart is 'einfamilienhaus | doppelhaus | reihenhaus | mehrfamilienhaus';
comment on column public.waermepumpen_anfragen.baujahr is 'vor-1970 | 1970-1990 | 1990-2010 | nach-2010';
comment on column public.waermepumpen_anfragen.beheizungsflaeche is 'unter-100 | 100-150 | 150-200 | ueber-200 (m²)';
comment on column public.waermepumpen_anfragen.warmwasser is 'ja | nein';
comment on column public.waermepumpen_anfragen.heizsystem is 'heizkoerper | fussbodenheizung | beides';
comment on column public.waermepumpen_anfragen.zeitplan is 'sofort | 3-6-monate | 6-12-monate | nur-info';
comment on column public.waermepumpen_anfragen.eigenheim is 'ja | nein';
comment on column public.waermepumpen_anfragen.anrede is 'Herr | Frau | Divers';

create index waermepumpen_anfragen_created_at_idx on public.waermepumpen_anfragen (created_at desc);
create index waermepumpen_anfragen_referenz_nummer_idx on public.waermepumpen_anfragen (referenz_nummer);

-- ── Energieberatung ──────────────────────────────────────────────────────────

create table public.energieberatung_anfragen (
  id                     uuid primary key default gen_random_uuid(),
  created_at             timestamptz not null default now(),
  referenz_nummer        text not null,

  -- Kategorie-spezifisch (Schritte 1-6 des Formulars)
  gebaeudetyp            text not null,
  baujahr                text not null,
  sanierungsstatus       text not null,
  beratungsziel          text not null,
  foerderberatung        text not null,
  eigenheim              text not null,

  -- Kontaktdaten
  plz                    text not null check (plz ~ '^[0-9]{5}$'),
  anrede                 text not null,
  vorname                text not null,
  nachname               text not null,
  email                  text not null check (email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  telefon                text not null,
  strasse                text not null,
  ort                    text not null,

  datenschutz_akzeptiert boolean not null check (datenschutz_akzeptiert),

  status                 text not null default 'neu'
                           check (status in ('neu', 'kontaktiert', 'vermittelt', 'abgelehnt'))
);

comment on table public.energieberatung_anfragen is
  'Anfragen aus dem Energieberatungs-Formular (/anfrage-energieberatung). Enthält personenbezogene Daten — Zugriff nur über den Service-Role-Key.';
comment on column public.energieberatung_anfragen.referenz_nummer is
  'Im Client erzeugt (Format GC-XXXXX). Bewusst NICHT unique.';
comment on column public.energieberatung_anfragen.gebaeudetyp is 'einfamilienhaus | mehrfamilienhaus | gewerbeobjekt';
comment on column public.energieberatung_anfragen.baujahr is 'vor-1970 | 1970-1990 | 1990-2010 | nach-2010';
comment on column public.energieberatung_anfragen.sanierungsstatus is 'unsaniert | teilweise | vollstaendig';
comment on column public.energieberatung_anfragen.beratungsziel is 'energie-sparen | foerderungen | sanierungsplan | heizsystem';
comment on column public.energieberatung_anfragen.foerderberatung is 'ja | nein';
comment on column public.energieberatung_anfragen.eigenheim is 'ja | nein';
comment on column public.energieberatung_anfragen.anrede is 'Herr | Frau | Divers';

create index energieberatung_anfragen_created_at_idx on public.energieberatung_anfragen (created_at desc);
create index energieberatung_anfragen_referenz_nummer_idx on public.energieberatung_anfragen (referenz_nummer);

-- ── Row Level Security ───────────────────────────────────────────────────────
--
-- RLS aktiv, aber BEWUSST ohne jede Policy: die Tabellen enthalten Klarnamen,
-- Adressen, Telefonnummern und E-Mail-Adressen. Ohne Policy kommt der öffentliche
-- Anon-Key an keine einzige Zeile. Der Service-Role-Key in den API-Routen umgeht
-- RLS und schreibt weiterhin. Lesen für Menschen: Supabase-Dashboard.

alter table public.solar_anfragen            enable row level security;
alter table public.waermepumpen_anfragen     enable row level security;
alter table public.energieberatung_anfragen  enable row level security;
