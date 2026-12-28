# Der Code

Inhalt: Aufbau · Dateien · Wichtige Namen · Fallen · Leistung

## Aufbau
Klassische Skripte ohne Module und ohne Build-Schritt. Alle teilen sich einen globalen Namensraum, die Reihenfolge in `spiel/index.html` zählt. Neue Dateien dort eintragen. three.js r159 liegt bei. Namen sind deutsch, Zeilen lang und dicht: mit `grep -n … | cut -c1-300` suchen, sonst wird die Ausgabe riesig. Änderungen am sichersten per Python-Skript mit exakter Ersetzung und Prüfung, dass die Stelle genau einmal vorkommt.

## Dateien in `spiel/`
| Datei | Inhalt |
|---|---|
| `daten.js` `karten.js` `vielfalt.js` | Reiche, Klassen, Gegner, Karten, Erfolge |
| `welt.js` `gebiete.js` `landschaft.js` `fuelle.js` `ferne.js` | Höhe, Orte, Bäume, Büsche, Steine, Fernsicht |
| `szene.js` | Figurentakt (`heldTakt`), Gegnertakt (`mobTakt`), Kamera, Interaktion |
| `kulisse.js` `tritt.js` | feste Körper: Bauten, Felsen, Stämme, Stufen |
| `figuren.js` `trachten.js` `foto.js` | Figuren, Kleidung, Modelle und Texturen |
| `kampf.js` `kunst.js` `wucht.js` `zaehmen.js` | Kampf, Spezialangriffe, Trefferwucht, Zähmen und Zucht |
| `anfang.js` `drache.js` `geschichte.js` `taten.js` | Vorspann, Drachenszene, Handlung, Aufträge |
| `leben.js` `licht.js` `stimmung.js` `grafik.js` | Tiere, Wetter, Licht, Nachbearbeitung, Neuigkeiten |
| `ui.js` `hud.js` `menue.js` `handel.js` `beute.js` `rucksack.js` `buecher.js` `heim.js` | Oberfläche und Menüs |
| `reise.js` `wegweiser.js` `karte.js` | Reisen, Wegfindung, Karte |
| `spiel.js` `eingabe.js` `netz.js` `main.js` | Spielstand, Steuerung, Mehrspieler, Start und `VERSION` |

## Wichtige Namen
- `S` Spielstand, `P` flüchtiger Spielerzustand, `KAM` Kamera, `EIN` Eingabe, `mobs` Gegner, `begl` Begleiter, `ren`/`scn` Zeichner und Szene.
- `hoehe(x,z)` Gelände, `boden(x,z)` begehbarer Boden, `trittNah(x,z)` mit Stufen in der Nähe, `ortBei(x,z)`, `teleport(x,z)`.
- `rnd()` ist Zufall, `hash(i,j,k)` fest je Stelle. Alles, was in der Welt steht, braucht `hash`, sonst springt es beim Weitergehen.
- `S.opt.qual` Qualitätsstufe 0 bis 3.
- Feste Körper: `kulStoss` (Bauten), `felsStoss` (Felsen und Stämme), `holzStoss` (nur Stämme und Büsche), `umgeh` (Gegner, Begleiter und Wild weichen aus). Ergebnis steht in `kAus`.
- `TRITT.alle`/`TRITT.holz` Bestand der Umgebung, `TRITT.fels`/`TRITT.stamm` die nahe Auswahl.

## Fallen
- **Koordinaten:** Gezeichnet wird relativ zur Figur (`x - S.x`, `z - S.z`), die Höhe absolut. Wer das vergisst, setzt Dinge an den falschen Ort.
- **Schnelle Schritte:** Rolle und Sturmangriff legen pro Bild viel Weg zurück. Kollision in Teilstücken rechnen, sonst springt man durch dünne Stämme.
- **Dicht stehende Hindernisse:** Einmal herausschieben kann in das nächste hineinschieben. Mehrmals prüfen, notfalls auf die alte Stelle zurück.
- **Frontal gegen einen Baum:** Ohne seitliches Abgleiten bleibt man kleben. Das fühlt sich wie ein Fehler an.
- **Partikel im Kasten um die Kamera:** An allen Rändern ausblenden und den Windweg aufsummieren. Zeit mal Windstärke lässt alles springen, sobald der Wind wechselt.
- **Texturen kommen verzögert** auf die Grafikkarte. Erscheint ein Modell nicht, zuerst die Warteschlange `FT.hoch` ansehen.
- **Alte Spielstände:** Neue Felder brauchen Vorgaben. Umbenanntes in `NAMEN_NEU`/`NAMEN_MAP` (`spiel.js`) eintragen.
- **Kamera in Szenen:** Hochformat braucht eigenen Abstand; Hauptfigur, Kopf und Ziel müssen im Bild sein; Rauch und Bäume dürfen nicht davor stehen. Szenen müssen überspringbar sein und Neuladen überstehen.

## Leistung
Ziel sind flüssige Bilder am Handy und 60 Bilder/s am PC. Vorher und nachher messen: Bildzeit, Zeichenaufrufe, Dreiecke, Speicher, Ladezeit. Bewährt: Instanzen statt Einzelobjekte, Fernstufen, Mengen nach `S.opt.qual`, schwere Arbeit über mehrere Bilder verteilen (Generatoren mit `yield`), keine neuen Objekte pro Bild, vor genauen Tests grob nach Entfernung aussortieren.

### Was seit 6.3 schon eingebaut ist
- **Sonnenschatten in zwei Lagen** (`licht.js`, `SCH`): Landschaft und Gebäude liegen in einer gemerkten Schattenkarte, nur Figuren kommen jedes Bild neu dazu. `SCH.neu = true` erzwingt einen Neubau, `SCH.aus` schaltet zum Vergleichen ab. Gilt nicht in Innenräumen (`HEIM.innen`), weil dort `scn` eine andere Szene ist.
- **Sichtprüfung je Instanz** (`tempo.js`, `SICHT`): Nur sichtbare Bäume, Felsen und Gebäudeteile gehen an die Grafikkarte, nahe zuerst. Sammlungen mit eigenen Attributen je Instanz (Blüten, Kraut) sind ausgenommen, sonst vertauschen sich Sorten.
- **Gras in Feldern** (`landschaft.js`, `grasZeig`): 16×16 Felder, nur sichtbare Halme werden hochgeladen.
- **Shader im Hintergrund** (`main.js`, `vorbau`): Nie eine Gruppe mit Platzhalter-Material an `ren.compile` geben. three.js liefert dann für alle folgenden Shader niedrige Genauigkeit. Kein `compileAsync` für Figuren, die gleich wieder verschwinden: es fragt später nach einem gelöschten Programm und stürzt ab.
- **Geländenetze nie auf `ax = NaN` setzen**, nur weil sich die Grafikstufe ändert: Das rechnet alles in einem Bild neu (130 ms).

### Seit 6.4: Spielfluss und Kamera
- **`fluss.js` (`FLUSS`)**: `UI.gross` geht durch eine Warteschlange, kleine Meldungen werden zu `UI.toast`. Dazu Siegeskarte mit Medaille (`S.med`, `S.medZ`), Hilfe nach Niederlagen (`S.vers`), „Als Nächstes“. Die Uhr läuft über `FLUSS.takt(dt)` mit der Spielzeit. Nie `setTimeout` und echte Zeit mischen: Tests im Zeitraffer bleiben sonst stehen.
- **`kamera.js` (`BLICK`)**: `S.opt.blick` 0 Schulter, 1 klassisch; `KAM.d < 2.2` heißt durch die Augen. Beim Blick durch die Augen blendet ein Uniform je Material (`userData.nahW`, Attribut `aA`) den eigenen Rumpf aus, Mitspieler nicht. Kamera immer auch am Hang und in hohem Gras prüfen.
- Pflanzen auf der Sichtlinie lösen sich über `gKd`/`gKo` auf (`BAUM_FREI` in `landschaft.js`).

### Seit 6.5: Bild
- Farbstimmung sitzt an zwei Stellen: `FILM` (`grafik.js`, alle Stufen) und `STIMM` (`szene.js`, Himmel je Reich). Schärfe und Randabdunklung stehen in `PP.ende`, nur ab Stufe 2.
- Ortsboden: Pflaster ist Fotolage 11, Anteil aus `vM.z`. Mauern mischen gegen Wiederholung einen gedrehten Ausschnitt.
- Shader geändert? Den Schlüssel in `customProgramCacheKey` mit ändern. In einzeiligem Code nie `//` mitten in die Zeile setzen, das schluckt den Rest.

### Seit 6.5.1: Name und Licht
- Der Spielname steht in `index.html` (`h1`, `title`, `#titelK`), im Schluss in `spiel.js` und im Guide. App-Name `LLoM` ist der letzte Wert beim Aufruf von `app/bau.sh`; der Paketname bleibt, sonst installiert Android eine zweite App ohne Spielstand.
- Leitmotiv: Die Figur trägt das letzte Licht von Midgard. `kroneL` (`krone.js`) zeigt je besiegtem Herrscher (`S.bosse`) ein Licht in der Krone. `lichtFall` (`anfang.js`) ist das fallende Licht in der ersten Szene.

### Messen
Kurz und gezielt testen: pro Änderung ein Test unter einer Minute, lange Durchläufe nur vor großen Auslieferungen.
`teil.js` zählt Dreiecke und Aufrufe je Durchgang, `spitz.js` sucht lange Bilder beim Laufen, `gleich.js` vergleicht das Bild mit alten Wegen Punkt für Punkt, `zeit.js` misst die Bildzeit. Für alt gegen neu `git worktree add <ordner> <stand>` anlegen und `W` darauf setzen. Beide gleichzeitig laufen lassen, sonst täuscht die Auslastung.
