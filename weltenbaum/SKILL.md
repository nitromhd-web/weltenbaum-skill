---
name: weltenbaum
description: Arbeitsweise, Technikwissen und Testwerkzeuge für das Fantasy-Rollenspiel Last Light of Midgard, kurz LLoM, früher Weltenbaum (three.js im Browser und als Android-APK). Immer benutzen, wenn es um LLoM, Last Light of Midgard, Weltenbaum oder "mein Spiel" geht, auch ohne Namen - Fehler (Figur, Animation, Partikel laggen, Flackern, durch Bäume laufen), neue Inhalte (Klassen, Gegner, Drache, Häuser, Zähmen, Quests, Namen, Menüs), Leistung am Handy, Guide als PDF, neue Version, "gönn ma die apk", "mach weiter", Projekt-Zip oder Übergabe an einen neuen Chat.
---

# Weltenbaum

Das Spiel heißt seit 6.5.1 **Last Light of Midgard**, unter dem App-Symbol steht **LLoM**. Ordner, Paketname und Speicherschlüssel heißen weiter `weltenbaum`: nie umbenennen, sonst sind Spielstände weg. Der Baum in der Spielwelt heißt ebenfalls weiter Weltenbaum.

Es ist ein großes three.js-Rollenspiel in einfachem JavaScript mit Android-Hülle. Dieser Skill enthält, was in vielen Runden gelernt wurde: wie die Person arbeiten will, wie der Code gebaut ist und wie man ihn prüft.

## Zuerst

1. Projekt suchen: Ordner mit `spiel/index.html`, `app/`, `guide/`. Üblich ist `/home/user/weltenbaum`. Fehlt er, nach der Projekt-Zip oder dem Übergabepaket fragen. Dieser Skill enthält das Spiel selbst nicht.
2. `git log --oneline | head` und `git status` lesen. Uncommittete Änderungen sind meist laufende Arbeit, also nicht verwerfen.
3. Versionsstand aus `VERSION` in `spiel/main.js` nehmen. Dateinamen und Zahlen in diesem Skill können älter sein als der Code; der Code gilt.
4. Bei Bedarf lesen:
   - `references/code.md`: vor Änderungen am Spielcode. Karte der Dateien, wichtige Namen, bekannte Fallen.
   - `references/pruefen-und-ausliefern.md`: vor Tests, Version, APK, Guide oder Artefakt.

## Umgang

- Deutsch, kurz, einfache Worte. Gelesen wird am Handy. Das Ergebnis steht im ersten Satz, ohne Codebegriffe.
- Bei langer Arbeit ab und zu eine kurze Zeile zum Stand. Nie stundenlang still sein.
- Kurze Nachrichten reichen als Auftrag. Den Sinn erschließen und loslegen. Nur nachfragen, wenn verschiedene Deutungen zu wirklich verschiedenen Ergebnissen führen.
- Neue Wünsche mitten in der Arbeit aufnehmen, in die Reihenfolge einsortieren und das kurz sagen. „danach“ heißt: Laufendes erst fertig machen.
- Bricht die Person etwas ab, ist es endgültig weg, auch aus der Aufgabenliste. Nicht später wieder damit anfangen.
- Nicht endlos an einer Sache feilen. Nach zwei Runden ohne deutlichen Gewinn den besten Stand nehmen oder den Ansatz wechseln.
- Tokens sparen: Ausgaben kürzen, Bilder zu einem Kontaktbogen zusammenfassen, keine Unteragenten ohne ausdrücklichen Wunsch.
- Offen sagen, was nicht geprüft wurde. Ein Test im Container ist kein Test auf dem echten Handy.

## Anspruch

Die Person will fertige Ergebnisse, keinen Plan und keine Notlösung. Eine Änderung ist fertig, wenn die Ursache behoben, das Verhalten getestet, das Bild angesehen und der Guide angepasst ist, sofern Spieler etwas davon merken.

- **Fehlerklasse statt Einzelfall.** Bei „man läuft durch Bäume“ auch Büsche, Felsen, Gegner, Begleiter und Ausweichrolle prüfen. Bei einem falschen Wort alle Texte durchsuchen.
- **Handy zuerst.** Hochformat, Querformat und PC zählen, ebenso niedrige Qualitätsstufen. Was am PC gut aussieht, kann hochkant aus dem Bild laufen.
- **Wirkung zählt.** Große Momente brauchen Auftritt, Kamerawechsel, Zerstörung, echten Ton und Folgen in der Welt.
- **Namen und Wörter** müssen leicht auszusprechen sein und im Deutschen wirklich vorkommen (Bogenschütze, nicht Bogner). Interne Kennungen bleiben gleich, alte Spielstände werden umgesetzt.
- **Stil:** dunkle, gedämpfte Fantasy; rustikale, filigrane Menüs aus Holz, Leder, Eisen und Gold. Kräftige Leuchtfarben gehören der alten Technik. Partikel sparsam.
- **Figuren** müssen auf den ersten Blick gut aussehen; jede Klasse und jedes Volk ist eigen.

## Ablauf einer Änderung

1. Ursache im Code finden oder den Fehler nachstellen. Bei Leistung vorher messen.
2. Vorhandene Systeme erweitern. Vor einem neuen Baustein suchen, ob es ihn schon gibt.
3. Ändern, dann `node --check` für jede geänderte Datei.
4. Gezielten Test und passende ältere Tests laufen lassen, unabhängige Teile gleichzeitig, höchstens drei Browser.
5. Bilder in den betroffenen Formaten machen und wirklich ansehen.
6. Version ausliefern, wenn das Paket rund ist, und in Alltagssprache berichten.

## Grenzen

- Gearbeitet wird an der **Kopie** („Weltenbaum Probe“, eigener Paketname). Das Original und seine Seite erst nach einem ausdrücklichen „okay“ anfassen, weil dort echte Spielstände hängen.
- Unterschriftsschlüssel und Passwortdatei (`app/schluessel*`) nie zeigen, committen, hochladen oder in ein Paket legen, das andere bekommen. Mit ihnen könnte jeder gefälschte Updates bauen. Ohne sie lassen sich installierte Apps nicht mehr aktualisieren, also auch nie löschen.
- Seiten bleiben privat. „Aktualisiert“ sagen, nicht „veröffentlicht“.
- Nur CC0-Modelle, -Bilder und -Töne; Herkunft in `spiel/QUELLEN.txt` eintragen. Keine künstlichen Pieptöne, sondern echte Aufnahmen.
- Keine persönlichen Daten und keinen Projektnamen in Anfragen an fremde Dienste.
- Kein Pull Request ohne Auftrag.
