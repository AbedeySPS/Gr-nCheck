-- GrünCheck — Kampagnen-Attribution
--
-- Speichert zu jeder Anfrage, über welche Anzeige bzw. Kampagne der Nutzer kam.
-- Damit steht die Zuordnung in der eigenen Datenbank statt nur in Google
-- Analytics: unabhängig von Aufbewahrungsfristen, von Adblockern unberührt und
-- Voraussetzung für einen späteren Offline-Conversion-Import — also die Frage,
-- welche Kampagne Leads bringt, die beim Fachbetrieb tatsächlich zum Auftrag werden.
--
-- Spaltennamen entsprechen ATTRIBUTION_FELDER in src/lib/anfrage-validation.ts.
-- Ausnahme: ga_session_id wird nicht gespeichert. Der Wert dient allein dazu,
-- das serverseitige generate_lead-Event der laufenden GA4-Sitzung zuzuordnen,
-- und hat nach dem Absenden keinen Erkenntniswert mehr.
--
-- Alle Spalten sind nullable: Ein direkter Besuch ohne Kampagne ist der
-- Normalfall, und eine Anfrage darf niemals an fehlenden Tracking-Daten
-- scheitern. Bestehende Zeilen bleiben unverändert gültig.

do $$
declare
  t text;
begin
  foreach t in array array[
    'solar_anfragen',
    'waermepumpen_anfragen',
    'energieberatung_anfragen'
  ]
  loop
    execute format($f$
      alter table public.%I
        add column if not exists gclid         text,
        add column if not exists gbraid        text,
        add column if not exists wbraid        text,
        add column if not exists utm_source    text,
        add column if not exists utm_medium    text,
        add column if not exists utm_campaign  text,
        add column if not exists utm_term      text,
        add column if not exists utm_content   text,
        add column if not exists landing_page  text,
        add column if not exists referrer      text,
        add column if not exists ga_client_id  text
    $f$, t);

    execute format(
      'comment on column public.%I.gclid is %L',
      t,
      'Google-Ads-Klick-ID. Schlüssel für den Offline-Conversion-Import, wenn aus dem Lead ein Auftrag wird.'
    );
    execute format(
      'comment on column public.%I.gbraid is %L',
      t,
      'Klick-ID für iOS-App-Kampagnen (ersetzt gclid, wenn kein Nutzer-Tracking möglich ist).'
    );
    execute format(
      'comment on column public.%I.wbraid is %L',
      t,
      'Klick-ID für iOS-Web-Kampagnen (ersetzt gclid, wenn kein Nutzer-Tracking möglich ist).'
    );
    execute format(
      'comment on column public.%I.landing_page is %L',
      t,
      'Erste Seite der Sitzung inkl. Query-String — zeigt, welche Landingpage den Lead erzeugt hat.'
    );
    execute format(
      'comment on column public.%I.ga_client_id is %L',
      t,
      'GA4-Client-ID aus dem _ga-Cookie. Verbindet die DB-Zeile mit der Sitzung in GA4. Nur gesetzt bei Analytics-Einwilligung.'
    );

    -- Kampagnen-Auswertung ("Welche Kampagne bringt wie viele Leads?") ist die
    -- häufigste Abfrage auf diesen Spalten. Partiell, weil die große Mehrheit
    -- der Zeilen bei Direktbesuchen NULL bleibt.
    execute format(
      'create index if not exists %I on public.%I (utm_campaign, created_at desc) where utm_campaign is not null',
      t || '_utm_campaign_idx',
      t
    );
    execute format(
      'create index if not exists %I on public.%I (gclid) where gclid is not null',
      t || '_gclid_idx',
      t
    );
  end loop;
end $$;
