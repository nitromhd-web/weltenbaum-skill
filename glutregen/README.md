# Glutregen (Arbeitstitel)

Eigenes Cyberpunk-Spiel in Ich-Sicht für Handy und PC. Schauplatz ist Morrhafen, eine Hafenstadt hinter Deichen.

Stand: begehbare Stadt mit Verkehr, Passanten, eigenem Schwebemotorrad, Tageszeiten und Karte. Dazu Kampf, Schleichen, Hacken und Implantate. Der Fortschritt wird im Browser gespeichert.

Es fehlen noch: Missionen und Geschichte, Musik, hackbare Tore, drei der vier Wahrzeichen (Containerbogen, Deichturm, versunkener Hof).

```
npm install
npm run dev      # zum Entwickeln
npm test         # Stadtplan, Kampfregeln, Verkehr, Motorrad, Spielstand
npm run build    # fertige Seite in dist/
node tests/touch.mjs             # Steuerung im echten Browser (nach dem Build)
node tests/kampf.mjs <ordner>    # ganzer Kampf per Touch, mit Bildern (nach dem Build)
node tests/fahrt.mjs <ordner>    # Motorrad, Karte und Spielstand per Touch (nach dem Build)
node tests/pc.mjs <ordner>       # Maus und Tastatur (nach dem Build)
node tests/bilder.mjs <ordner>   # Bilder je Viertel und Tageszeit (nach dem Build)
node tests/messen.mjs            # Zeichenaufrufe, Dreiecke, Rechenzeit (nach dem Build)
```

- `src/welt/`: Stadtplan, Netze, Schilder, Materialien, Verkehr, Passanten, Tageszeit
- `src/spieler/`: Bewegung, Motorrad, Waffen und Eingabe
- `src/speicher.js`: Spielstand mit Version und Sicherung
- `src/karte.js`: kleine Karte und Stadtkarte
- `src/kern/`: Zufall und Bildkette

Farben: Bernstein, Korallenrot, Blau, Violett. Kein Grün, keine Pflanzen.
