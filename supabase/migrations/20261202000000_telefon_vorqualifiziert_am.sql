-- Nach einer telefonischen Vorqualifizierung intern das tatsächliche Gesprächsdatum eintragen.
-- NULL ist der Normalfall für direkt weitergeleitete Online-Anfragen.
alter table public.solar_anfragen add column telefon_vorqualifiziert_am date;
alter table public.waermepumpen_anfragen add column telefon_vorqualifiziert_am date;
alter table public.energieberatung_anfragen add column telefon_vorqualifiziert_am date;
