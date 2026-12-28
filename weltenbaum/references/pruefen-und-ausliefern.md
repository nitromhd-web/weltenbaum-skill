# Prüfen und Ausliefern

Inhalt: Werkzeuge · Eigener Test · Bilder · Ausliefern · Übergabe

## Werkzeuge in `scripts/`
Node mit Playwright und Chromium nötig. `SPIEL` zeigt auf den Ordner `spiel` (Vorgabe `/home/user/weltenbaum/spiel`).

| Datei | Zweck |
|---|---|
| `br.sh <befehl>` | hält höchstens drei Browser gleichzeitig offen |
| `lib3.js` | startet das Spiel und steuert die Bilder von Hand |
| `start.js` | `los('pc'\|'hoch'\|'quer', [klassen], stufe)`: fertige Figur in der Welt |
| `fest.js <reich 0-8>` | Bäume, Büsche, Felsen, Rolle, niedrige Bildrate, Gegner (ab Version 6.2) |
| `film.js <pc\|hoch\|quer> <präfix> <zeiten>` | Bilder der Drachenszene nach `AUS` (ab 6.2) |
| `kontakt.py <ordner> <aus.jpg> <spalten> <breite> <namen>` | Kontaktbogen, Namen ohne `.jpg` |

```bash
K=<skill>/scripts; export SPIEL=/home/user/weltenbaum/spiel
for r in 0 3 8; do timeout 85 bash $K/br.sh node $K/fest.js $r > fest$r.log 2>&1 & done; wait; cat fest?.log
```

Einzelne Läufe unter etwa einer Minute halten, lange aufteilen. Den Exit-Code nicht mit einem Erfolg verwechseln: `fest.js` meldet Fehler mit `FEHLT` im Text.

## Eigener Test
```js
const { los } = require('<skill>/scripts/start.js');
(async () => {
  const k = await los('hoch', ['krieger', null, null], 20);
  await k.f(() => { leerM(); });              // Code im Spiel, hier: Gegner entfernen
  await k.lauf(30);                           // 30 Bilder, ohne zu zeichnen
  await k.shot('bild.jpg');
  console.log(k.fehler());                    // muss leer sein
  await k.ende();
})().catch(e => { console.error(e); process.exit(1); });
```
`__leise(f)` rechnet ohne Zeichnen, `__takt(n, 33)` schaltet n Bilder weiter. Beim stillen Rechnen werden Texturen nicht hochgeladen; wie man das nachholt, zeigt die Schleife in `film.js`.

Bei Umbauten zusätzlich ein neues Spiel vom Startbild an spielen, einen alten Spielstand laden, in einer Szene neu laden und eine Szene überspringen. Schlägt ein Test fehl, klären, ob das Spiel oder der Test falsch liegt. Die Grenze nicht lockern, nur damit er grün wird.

## Bilder
Vorher und nachher aus demselben Blickwinkel. Fragen beim Ansehen: Ist die Hauptsache groß und hell genug? Abgeschnitten? Verdeckt? Lesbar am Handy? Ein Bild prüft keine Bewegung; dafür mehrere Zeitpunkte oder Messwerte nehmen.

## Ausliefern
1. Version an vier Stellen: `VERSION` in `spiel/main.js`, `NEUES` in `spiel/stimmung.js`, `CODE` in `app/bau.py` (immer eins höher, sonst verweigert Android das Update), `NAME` in `app/neben.py`.
2. Guide: Text in `guide/g.py` anpassen, mit `guide/mach.sh` bauen, PDF ansehen.
3. APK, aus dem Projektordner:
   ```bash
   app/bau.sh <arbeitsordner> <android-build-tools> <huelle-oder-alte.apk> "$PWD/app/weltenbaum-<version>-probe.apk" de.weltenbaum.probe "Weltenbaum Probe"
   ```
   Das Skript unterschreibt, prüft und vergleicht den Inhalt. Am Ende müssen „ausgerichtet“ und „Inhalt gleich“ stehen. Es braucht den vorhandenen Schlüssel. Fehlt er, nicht einfach einen neuen erzeugen: Das Update ließe sich nicht über die alte App installieren. Erst fragen.
4. APK und ein Bild an die Person schicken.
5. Private Seite „Weltenbaum Probe“ aktualisieren: über die Artefaktliste suchen, aktuelle Version und Dateiliste lesen, nur geänderte Dateien senden. Pfade ohne `spiel/`. Neue Dateien und `index.html` nicht vergessen. Nicht mit dem Original verwechseln.
6. Commit. Erledigte Aufgaben abhaken.

Bericht: was neu ist, was geprüft wurde, was offen ist. Kurz.

## Übergabe an einen neuen Chat
Eine einzige Zip mit Projekt, offenen Punkten und Einrichtung. Offenes ehrlich auflisten. Enthält sie den Schlüssel, der Person deutlich sagen, dass sie die Zip nicht weitergeben darf.
