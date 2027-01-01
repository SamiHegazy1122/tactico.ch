# Tactico.ch – Website

Berühmte Taktiken am animierten Board, eigenes Taktikboard, Coaching, Transfermarkt ohne Marktwert und Abo für den Schweizer Fussball. Mit Anmeldung, Ausweis-Prüfung und Eltern-Portal.

## Dateien
- `index.html` – Grundgerüst: Kopfzeile, Fusszeile, Menüleiste fürs Handy
- `app.js` – alle Seiten, Texte und Animationen (die Texte stehen ganz oben unter «Inhalte»)
- `anmeldung.js` – Anmelden, Mein Konto, Eltern-Portal, Vereine, Kontrolle
- `gemeinsam.js` – Regeln, die im Browser und auf dem Server gelten: Alter, Ligen, Prüfungen, Betreiber
- `server/`, `api/`, `vercel.json` – der Server: Datenbank, E-Mail, Ausweis-Prüfung
- `vorschau.js` – Beispieldaten, nur für die Vorschau ohne Server
- `taktiken.js` – alle Taktiken, Spieler, Formationen und Spielstile fürs Board (oben steht, wie man eine neue Taktik einträgt)
- `uebungen.js` – alle Coaching-Übungen mit Zeichnungen (oben steht, wie man eine neue einträgt)
- `uebungen/` – die fertigen PDFs, eins pro Übung und `alle-uebungen.pdf`
- `server/mailvorlage.js` – so sehen die E-Mails aus
- `test/` – automatische Tests für Server und Website, `werkzeug/server.mjs` startet alles auf dem eigenen Computer
- `werkzeug/pdf-erstellen.js` – erstellt die PDFs neu, wenn sich eine Übung geändert hat
- `style.css` – Farben und Gestaltung
- `rasen.jpg`, `ball.webp` – Rasen und rollender Ball (selbst erstellt)
- `archivo.woff2` – Schrift Archivo (Lizenz: SIL Open Font License 1.1, https://github.com/Omnibus-Type/Archivo)
- `tactico-logo.png` – Logo, `logo-mail.png` – kleines Logo für die E-Mails

## Anschauen
- Doppelklick auf `index.html`, dann öffnet sie sich im Browser.
- Oder in VS Code die Erweiterung **Live Server** installieren, Rechtsklick auf `index.html` → **Open with Live Server**. Dann lädt die Seite bei jeder Änderung automatisch neu.

## Seiten (über die Adresse nach dem #)
Die Startseite (`#start`) ist nur der Einstieg: Rasen, dahinter das Menü. Alles andere hat eine eigene Seite. Die Aufteilung steht in `app.js` in der Liste `BEREICHE`.
- **Taktiken:** `#taktiken`, `#board`, `#regeln`. `#taktik-falsche-neun` startet eine Taktik direkt.
- **Transfermarkt:** `#transfermarkt`, `#spieler-luca-meier`
- **Coaching:** `#coaching`, `#coaching-kinder`, `#coaching-junioren`, `#coaching-aktive`, `#uebung-rondo`
- **Clubs:** `#clubs`, `#verein-verifizieren`, `#pruefung`, `#club-fc-musterdorf`
- **Für dich:** `#konto`, `#registrieren`, `#eltern`, `#kind`, `#abo`
- **Unten:** `#impressum`, `#datenschutz`, `#agb`
- **Nur fürs Team, nicht im Menü:** `#kontrolle`

## Video zu einer Übung einfügen
In `uebungen.js` bei der Übung unter `video` einen YouTube-Link oder eine Videodatei eintragen, zum Beispiel `video:'videos/rondo.mp4'`.

## Anmeldung, Ausweis und Kinderschutz
- **Ab 18:** eigener Ausweis, Name und Geburtsdatum müssen zum Profil passen.
- **16 und 17:** meldet sich selbst an. Ein Elternteil bekommt einen Link, zeigt den eigenen Ausweis und stimmt zu.
- **12 bis 15:** nur ein Elternteil kann das Profil anlegen (`#kind`). Sichtbar nur für geprüfte Vereine, ohne Foto und ohne ganzen Nachnamen.
- **Vereine:** Name und Website gibt es nur einmal, ein Code auf der eigenen Website, Ausweis der Person, Rückruf vom Team.
- Danach bestätigt der Verein den Spieler in seinem Konto, und das Team gibt unter `#kontrolle` frei. Der Server lehnt eine Freigabe ab, wenn etwas davon fehlt.

Öffentlich ist nie das genaue Geburtsdatum, nur der Jahrgang. Jeder kann seine Daten unter `#konto` herunterladen und löschen. Wer sich 2 Jahre nicht anmeldet, wird gewarnt und 30 Tage später gelöscht.

Die Altersgrenzen, Ligen und Regeln stehen in `gemeinsam.js`. Ohne Server (Doppelklick, Live Server, Vorschau auf claude.ai) läuft alles mit erfundenen Beispieldaten aus `vorschau.js`. Auf der echten Website kommen nur Daten aus der Datenbank.

## Online gehen mit Vercel

### Schritt 1: gratis ausprobieren (Testbetrieb)
Im Testbetrieb können sich nur das Team und erfundene Adressen mit `@test.ch` anmelden. Alle E-Mails landen beim Team, und die Ausweis-Prüfung ist nur nachgestellt. Es kostet nichts.
1. **Vercel:** Auf https://vercel.com/new mit GitHub anmelden (Plan «Hobby», gratis) und dieses Repository importieren. Nichts umstellen, nur auf «Deploy» klicken.
2. **Datenbank:** Im Projekt unter «Storage» Supabase wählen (gratis), Region **Central Europe (Zurich)**. Vercel trägt `POSTGRES_URL` selbst ein. Die Tabellen entstehen von allein.
3. **Team:** Unter «Settings», «Environment Variables» `TEAM_EMAILS` mit der eigenen E-Mail eintragen. Danach unter «Deployments» beim obersten Eintrag «Redeploy» klicken.
4. **E-Mail (freiwillig):** Bei https://resend.com mit **der gleichen E-Mail** ein Gratis-Konto machen und den Schlüssel als `RESEND_API_KEY` eintragen. Ohne Schlüssel steht der Anmeldecode in Vercel unter «Logs».
5. Auf der Website `#kontrolle` öffnen, anmelden und «Beispielvereine zum Testen anlegen» drücken. Dann in einem anderen Browser (oder privaten Fenster) zum Beispiel als `luca@test.ch` ein Profil erstellen.

**Im Testbetrieb keine echten Personen eintragen**, denn der Gratis-Plan von Vercel enthält keinen Vertrag für fremde Personendaten und ist nur für private Zwecke erlaubt.

### Schritt 2: echte Anmeldung
Sie geht von selbst auf, sobald alles eingerichtet ist. Was noch fehlt, steht unter `#kontrolle`. Testdaten werden dabei gelöscht.
1. **Vercel Pro** nehmen (wegen Datenschutz und Nutzungsregeln), dazu Supabase Pro (die Gratis-Datenbank schläft nach einer Woche ohne Besuch ein).
2. **Domain:** Unter «Settings», «Domains» die eigene Domain eintragen.
3. **E-Mail:** Bei Resend die Domain bestätigen und `MAIL_VON` setzen.
4. **Ausweis:** Bei https://dashboard.stripe.com «Identity» aktivieren. Unter «API-Schlüssel» einen **eingeschränkten** Schlüssel erstellen: Identity «Verification Sessions» auf Schreiben, «Verification Results» und «Recent Detailed Verification Results» auf Lesen. Mit `rk_test_` läuft Stripe als Test, erst mit `rk_live_` geht die echte Anmeldung auf.
5. In `gemeinsam.js` bei `BETREIBER` Name, Adresse und E-Mail eintragen (für Impressum und Datenschutz).

| Name | Inhalt |
|---|---|
| `TEAM_EMAILS` | wer die Kontrolle machen darf, mit Komma getrennt. Im Testbetrieb bekommt die erste Adresse alle E-Mails |
| `RESEND_API_KEY` | Schlüssel von Resend |
| `MAIL_VON` | Absender, zum Beispiel `Tactico <info@deine-domain.ch>` |
| `STRIPE_KEY` | der eingeschränkte Schlüssel von Stripe |
| `SEITE` | nur nötig, wenn die Links in den E-Mails auf eine andere Adresse zeigen sollen, zum Beispiel `https://tactico.ch` |
| `DB_CA` | freiwillig: Zertifikat von Supabase, damit die Verbindung zur Datenbank streng geprüft wird |

**Nie einen Schlüssel in den Code schreiben.** Das Repository ist öffentlich.

Datenschutz und AGB stehen in `app.js` unter «Rechtliches». Sie beschreiben, was die Website wirklich macht, sind aber ein Entwurf. Vor der echten Anmeldung muss sie eine Fachperson prüfen, auch weil Ausweise und Daten von Kindern besonders geschützt sind. Ändert sich der Einwilligungstext, `EINWILLIGUNG` in `gemeinsam.js` erhöhen.

## Testen
- `npm install`, dann `POSTGRES_URL=… npm start` und http://localhost:3000 öffnen.
- `TEST_DB=postgres://… npm test` spielt alles durch: den Server, jede Seite, jeden Knopf und die ganze Anmeldung im Browser. E-Mail und Stripe sind nachgebaut, es wird nichts verschickt. Die Tests legen eigene Datenbanken mit Namen `tactico_test_…` an.
- Für die Browser-Tests einmalig `npm install --no-save playwright && npx playwright install chromium`.
- Auf GitHub laufen die Tests bei jeder Änderung von selbst (Reiter «Actions»).

## Farben
Rasen `#2C8526` · Dunkler Rasen `#1B5C1A` · Kreide `#FFFFFF` · Navy `#0A1138` · Gelbe Karte `#FFE11F` · Rote Karte `#E2231A`

Die Aufstellungen der Profiteams zeigen das Prinzip, die Laufwege sind vereinfacht.
