# Tactico.ch – Website

Berühmte Taktiken am animierten Board, eigenes Taktikboard, Coaching, Transfermarkt ohne Marktwert und Abo für den Schweizer Fussball.

## Dateien
- `index.html` – Grundgerüst: Kopfzeile, Fusszeile, Menüleiste fürs Handy
- `app.js` – alle Seiten, Texte und Animationen (die Texte stehen ganz oben unter «Inhalte»)
- `taktiken.js` – alle Taktiken, Spieler, Formationen und Spielstile fürs Board (oben steht, wie man eine neue Taktik einträgt)
- `style.css` – Farben und Gestaltung
- `rasen.jpg`, `kreide.jpg`, `ball.webp` – Rasen, aufgemalte Buchstaben und rollender Ball (selbst erstellt)
- `archivo.woff2` – Schrift Archivo (Lizenz: SIL Open Font License 1.1, https://github.com/Omnibus-Type/Archivo)
- `tactico-logo.png` – Logo

## Anschauen
- Doppelklick auf `index.html`, dann öffnet sie sich im Browser.
- Oder in VS Code die Erweiterung **Live Server** installieren, Rechtsklick auf `index.html` → **Open with Live Server**. Dann lädt die Seite bei jeder Änderung automatisch neu.

## Seiten (über die Adresse nach dem #)
`#start`, `#taktiken`, `#taktik-falsche-neun` (startet eine Taktik direkt), `#board`, `#abo`, `#clubs`, `#transfermarkt`, `#coaching`, `#konto`, `#registrieren`, `#spieler-luca-meier`, `#bildkontrolle`

Jeder Buchstabe von TACTICO ist ein Menü: **T**aktiken, **A**bo, **C**lubs, **T**ransfermarkt, **I**ch, **C**oaching, **O**nline gehen.

## Spielerfoto einfügen
Bild (Hochformat 4:5) in den Ordner legen und in `app.js` beim Spieler unter `foto` den Dateinamen eintragen, zum Beispiel `foto:'luca.jpg'`. Unter `spiele` kommt die Anzahl Spiele, sobald sie bekannt ist. Die Ligen stehen in der Liste `LIGEN`.

## Farben
Rasen `#2C8526` · Dunkler Rasen `#1B5C1A` · Kreide `#FFFFFF` · Navy `#0A1138` · Gelbe Karte `#FFE11F` · Rote Karte `#E2231A`

Die Spieler im Transfermarkt und ihre Zahlen sind Beispieldaten. Die Aufstellungen der Profiteams zeigen das Prinzip, die Laufwege sind vereinfacht.
