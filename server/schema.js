// Aufbau der Datenbank. Der Server legt alles beim ersten Start selbst an, man muss nichts von Hand einrichten.
// Bei einer Änderung unten einen neuen Eintrag anhängen, nie einen alten ändern.
module.exports=[`
create schema if not exists tactico;
create table tactico.einstellungen(name text primary key, wert text not null);

-- Ein Konto gehört zu einer E-Mail. Vom Ausweis bleiben nur Name, Geburtsdatum und der Tag der Prüfung, nie ein Bild.
create table tactico.konten(
 id uuid primary key default gen_random_uuid(), email text not null unique, erstellt timestamptz not null default now(),
 ausweis_am timestamptz, ausweis_vorname text, ausweis_nachname text, ausweis_geb date, person text unique);
create table tactico.codes(email text primary key, hash text not null, versuche int not null default 0, bis timestamptz not null);
create table tactico.sitzungen(hash text primary key, konto uuid not null references tactico.konten on delete cascade, bis timestamptz not null);
create table tactico.ausweise(
 id text primary key, konto uuid not null references tactico.konten on delete cascade,
 stand text not null default 'offen' check(stand in('offen','laeuft','ok','nein')), grund text, erstellt timestamptz not null default now());

create table tactico.vereine(
 id uuid primary key default gen_random_uuid(), konto uuid references tactico.konten on delete set null, slug text not null,
 name text not null, kern text not null, web text not null, liga text not null, verband text not null, kuerzel text not null, logo bytea,
 wer text, funktion text, code text not null, code_am timestamptz, bis timestamptz not null,
 team text check(team in('ok','nein')), grund text, gemeldet boolean not null default false, erstellt timestamptz not null default now());
-- Jeden Verein gibt es nur einmal. Abgelehnte Anträge geben den Namen wieder frei
create unique index vereine_kern on tactico.vereine(kern) where team is distinct from 'nein';
create unique index vereine_web on tactico.vereine(web) where team is distinct from 'nein';
create unique index vereine_slug on tactico.vereine(slug) where team is distinct from 'nein';
create unique index vereine_konto on tactico.vereine(konto) where team is distinct from 'nein';

-- kind = ein Elternteil hat das Profil angelegt, das Konto gehört dem Elternteil
create table tactico.spieler(
 id uuid primary key default gen_random_uuid(), konto uuid not null references tactico.konten on delete cascade, kind boolean not null default false,
 vorname text not null, nachname text not null, geb date not null, verein uuid not null references tactico.vereine on delete cascade,
 position text not null, liga text not null, fuss text not null, pass text not null, foto bytea,
 verein_ok text check(verein_ok in('ok','nein')), team text check(team in('ok','nein')), grund text, gemeldet boolean not null default false,
 geaendert timestamptz not null default now(), erstellt timestamptz not null default now(), check(not(kind and foto is not null)));
create unique index spieler_pass on tactico.spieler(pass) where verein_ok is distinct from 'nein' and team is distinct from 'nein';
create unique index spieler_selbst on tactico.spieler(konto) where not kind;
create index spieler_verein on tactico.spieler(verein);

-- Zustimmung der Eltern. umfang: 'oeffentlich' (16 und 17) oder 'vereine' (unter 16, nur geprüfte Vereine sehen es)
create table tactico.freigaben(
 id uuid primary key default gen_random_uuid(), spieler uuid not null references tactico.spieler on delete cascade,
 email text not null, hash text unique, konto uuid references tactico.konten on delete cascade,
 umfang text not null check(umfang in('oeffentlich','vereine')), fassung text, zugestimmt timestamptz, bis timestamptz not null, erstellt timestamptz not null default now());
create unique index freigaben_spieler on tactico.freigaben(spieler);

create table tactico.meldungen(id bigserial primary key, art text not null, ziel text not null, name text not null, erstellt timestamptz not null default now());
create table tactico.grenzen(was text not null, zeit timestamptz not null default now());
create index grenzen_was on tactico.grenzen(was,zeit);
-- Wer hat wann was entschieden
create table tactico.protokoll(id bigserial primary key, konto uuid, was text not null, ziel text, zeit timestamptz not null default now());
`,`
-- Nur unser Server darf an die Daten. Die öffentliche Schnittstelle von Supabase kommt nicht dran
do $$ declare t text; begin for t in select tablename from pg_tables where schemaname='tactico' loop execute format('alter table tactico.%I enable row level security',t); end loop; end $$;
revoke all on schema tactico from public;
`,`
-- test = im Testbetrieb entstanden. Verschwindet von selbst, sobald die echte Anmeldung offen ist
alter table tactico.konten add column test boolean not null default false, add column zuletzt timestamptz not null default now(), add column gewarnt timestamptz;
alter table tactico.vereine add column test boolean not null default false;
-- Wann jemand ausdrücklich ja gesagt hat, und zu welcher Fassung vom Text
alter table tactico.spieler add column einwilligung timestamptz, add column fassung text;
alter table tactico.ausweise add column einwilligung timestamptz, add column fassung text;
`];
