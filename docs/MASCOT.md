# Krokki: neue Posen

Die Website zeigt Krokki in verschiedenen Posen. Neue Posen erzeugt ihr mit einem Bildgenerator (z. B. ChatGPT), die Website-Einbindung läuft automatisch.

## Ablauf

1. Im Bildgenerator ein bestehendes Krokki-Bild als **Referenz** hochladen (z. B. den Kneipentour- oder Spieleabend-Post)
2. **Basis-Prompt** und einen **Posen-Prompt** zusammen einfügen
3. PNG speichern als `assets/mascot/inbox/<pose>.png`, der Dateiname ist der Name der Pose (siehe Tabelle)
4. `pnpm mascot` ausführen (macOS): Freistellen, Sticker-Kontur, WebP. Die Seite nutzt die neue Pose sofort, wo sie vorgesehen ist

## Basis-Prompt (immer mitgeben)

```text
Use the attached crocodile as the exact same character: cartoon crocodile mascot, bright green skin,
long rounded snout, big friendly open grin with small white teeth, large round eyes with thick black
outlines and eyebrows, cream-yellow belly with segment lines, small back spikes, bold black outlines,
vibrant flat colors with soft cel shading. Plain solid light grey background (#e9e9e9), character fully
in frame with some margin, no text, no letters, no logos, no other objects or people unless described.
```

## Posen

Live sind Kummerkasten (`brief`, Fallback `letter`), AdA (`abschluss`, Fallback `cap`), Hochschulsport (`sport`, Fallback `ball`), Merch (`merch`, Fallback `sunglasses`) und 404 (`baustelle`, Fallback `helmet`). Die Fallbacks sind Büsten mit gezeichneten Requisiten aus `scripts/build-mascot.mjs`. Die übrigen Posen sind vorbereitet: PNG generieren, `pnpm mascot`, dann an der genannten Stelle `<Krokki pose={pickPose("name")} />` einbauen.

| Datei           | Wo                   | Prompt                                                                                                                                                                                                                      |
| --------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `baustelle.png` | 404-Seite            | Full body, wearing a yellow construction helmet and an orange safety vest, holding a small traffic cone under one arm, scratching his head with the other hand, slightly confused but cheerful.                             |
| `pause.png`     | Fehlerseite (Server) | Full body, sitting on a toolbox, holding a wrench, wiping his forehead, tired but smiling, small sweat drop.                                                                                                                |
| `kante.png`     | Footer               | Front view, only head, shoulders and both hands visible above a straight horizontal edge at the very bottom of the image, both hands gripping that edge, peeking over it and smiling at the viewer. Nothing below the edge. |
| `merch.png`     | Merch                | Full body, wearing a navy blue hoodie and black sunglasses, arms crossed, confident cool pose, leaning slightly.                                                                                                            |
| `sport.png`     | Hochschulsport       | Full body, wearing a red tracksuit with two white stripes on the sleeves and trousers (no brand logos), white sneakers and a sweatband, dribbling an orange basketball, dynamic sporty pose.                                |
| `brief.png`     | Kummerkasten         | Sitting cross-legged, holding a white envelope with a red heart seal close to his chest, warm and caring smile, slightly tilted head.                                                                                       |
| `megafon.png`   | News                 | Full body, standing on a small wooden crate, shouting happily into a red megaphone, one arm raised.                                                                                                                         |
| `hallo.png`     | Über uns             | Full body, waving with one hand towards the viewer, the other hand on his hip, friendly and welcoming.                                                                                                                      |
| `abschluss.png` | AdA-Schein           | Full body, wearing a black graduation cap and gown, proudly holding up a rolled diploma with a red ribbon.                                                                                                                  |
| `guide.png`     | Studi-Guide          | Full body, wearing a small backpack, holding an unfolded map, pointing forward like a tour guide, adventurous smile.                                                                                                        |
| `kaffee.png`    | Studio-Login         | Sitting at a small desk with an open laptop, holding a big white coffee mug, relaxed and focused.                                                                                                                           |

## Hinweise

- Keine echten Markenlogos (z. B. die drei Adidas-Streifen) generieren lassen: Markenrecht
- Einfarbiger Hintergrund ist wichtig, sonst wird die Freistellung unsauber
- Ohne macOS: fertig freigestellte PNGs direkt als `assets/mascot/full-<pose>.png` ablegen und `pnpm mascot` ausführen
- Technik: `scripts/cutout.swift` (Freistellen mit Apple Vision), `scripts/build-mascot.mjs` (Sticker-Look, Größen nach `src/lib/content/krokki-poses.json`), Einbindung über `pickPose()` in `src/lib/content/krokki.ts`
