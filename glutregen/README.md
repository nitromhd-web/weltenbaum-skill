# Glutregen (Arbeitstitel)

Eigenes Cyberpunk-Spiel in Ich-Sicht für Handy und PC. Schauplatz ist Morrhafen, eine Hafenstadt hinter Deichen.

Stand: begehbare Stadt mit Kampf, Schleichen, Hacken und Implantaten. Fahrzeuge, Tore und Missionen fehlen noch.

```
npm install
npm run dev      # zum Entwickeln
npm test         # Stadtplan und Bewegung
npm run build    # fertige Seite in dist/
node tests/touch.mjs             # Steuerung im echten Browser (nach dem Build)
node tests/kampf.mjs <ordner>    # ganzer Kampf per Touch, mit Bildern (nach dem Build)
node tests/bilder.mjs <ordner>   # Bilder (nach dem Build)
```

- `src/welt/`: Stadtplan, Netze, Schilder, Materialien
- `src/spieler/`: Bewegung und Eingabe
- `src/kern/`: Zufall und Bildkette

Farben: Bernstein, Korallenrot, Blau, Violett. Kein Grün, keine Pflanzen.
