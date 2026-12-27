# Tactico.ch – Website

Berühmte Taktiken am animierten Board, eigenes Taktikboard, Coaching, Transfermarkt ohne Marktwert und Abo für den Schweizer Fussball.

## Dateien
- `index.html` – Grundgerüst: Kopfzeile, Fusszeile, Menüleiste fürs Handy
- `app.js` – alle Seiten, Texte und Animationen (die Texte stehen ganz oben unter «Inhalte»)
- `taktiken.js` – alle Taktiken, Spieler, Formationen und Spielstile fürs Board (oben steht, wie man eine neue Taktik einträgt)
- `uebungen.js` – alle Coaching-Übungen mit Zeichnungen (oben steht, wie man eine neue einträgt)
- `uebungen/` – die fertigen PDFs, eins pro Übung und `alle-uebungen.pdf`
- `werkzeug/pdf-erstellen.js` – erstellt die PDFs neu, wenn sich eine Übung geändert hat
- `style.css` – Farben und Gestaltung
- `rasen.jpg`, `ball.webp` – Rasen und rollender Ball (selbst erstellt)
- `archivo.woff2` – Schrift Archivo (Lizenz: SIL Open Font License 1.1, https://github.com/Omnibus-Type/Archivo)
- `tactico-logo.png` – Logo

## Anschauen
- Doppelklick auf `index.html`, dann öffnet sie sich im Browser.
- Oder in VS Code die Erweiterung **Live Server** installieren, Rechtsklick auf `index.html` → **Open with Live Server**. Dann lädt die Seite bei jeder Änderung automatisch neu.

## Seiten (über die Adresse nach dem #)
Die Startseite (`#start`) ist nur der Einstieg: Rasen, dahinter das Menü. Alles andere hat eine eigene Seite. Die Aufteilung steht in `app.js` in der Liste `BEREICHE`.
- **Taktiken:** `#taktiken`, `#board`, `#regeln`. `#taktik-falsche-neun` startet eine Taktik direkt.
- **Transfermarkt:** `#transfermarkt`, `#spieler-luca-meier`
- **Coaching:** `#coaching`, `#coaching-kinder`, `#coaching-junioren`, `#coaching-aktive`, `#uebung-rondo`
- **Clubs:** `#clubs`, `#verein-verifizieren`, `#pruefung`, `#club-fc-musterdorf`
- **Für dich:** `#konto`, `#registrieren`, `#abo`
- **Nur fürs Team, nicht im Menü:** `#kontrolle`

## Spielerfoto einfügen
Bild (Hochformat 4:5) in den Ordner legen und in `app.js` beim Spieler unter `foto` den Dateinamen eintragen, zum Beispiel `foto:'luca.jpg'`. Unter `spiele` kommt die Anzahl Spiele, sobald sie bekannt ist. Die Ligen stehen in der Liste `LIGEN`.

## Video zu einer Übung einfügen
In `uebungen.js` bei der Übung unter `video` einen YouTube-Link oder eine Videodatei eintragen, zum Beispiel `video:'videos/rondo.mp4'`.

## Vereine und Spieler prüfen
Berühmte Teams stehen nur bei den Taktiken. Unter Clubs erscheinen geprüfte Schweizer Vereine aus `VEREINE` in `app.js` (`ok:true` = geprüft).
- **Verein:** Name und Website gibt es nur einmal. Der Verein setzt einen Code auf seine Website, das Team hakt unter `#kontrolle` alle Punkte ab und gibt frei.
- **Spieler:** Nur mit verifiziertem Verein, eine Registriernummer pro Profil, Jahrgang muss zur Liga passen, unter 18 mit Eltern.

Im Entwurf laufen diese Regeln nur im Browser und lassen sich umgehen. Zum Start müssen sie auf einem Server laufen, mit Login, Datenbank und E-Mail-Versand. Ebenfalls nötig: Impressum, Datenschutzerklärung und AGB.

## Farben
Rasen `#2C8526` · Dunkler Rasen `#1B5C1A` · Kreide `#FFFFFF` · Navy `#0A1138` · Gelbe Karte `#FFE11F` · Rote Karte `#E2231A`

Die Vereine unter Clubs, die Spieler im Transfermarkt und ihre Zahlen sind Beispieldaten. Die Aufstellungen der Profiteams zeigen das Prinzip, die Laufwege sind vereinfacht.
