# Architektur

## Grundsätze

- **Eine App, ein Container, eine DB.** Kein CMS. Einziger optionaler externer Dienst zur Laufzeit: Instagram-API (serverseitig)
- **Server ist die Wahrheit.** Jede Eingabe wird serverseitig mit zod validiert
- **Inhalte ≠ Code.** Redaktion pflegt Posts, Events, Infoseiten, Merch und Sport in der DB. Rechtstexte und Site-Fakten (`src/lib/site.ts`) liegen im Code und laufen über Review

## Ordnerstruktur

```
src/
  env.ts                    Alle Env-Variablen (typisiert, validiert beim Start)
  hooks.server.ts           Start: Migration, Seeds, Bootstrap-Invite. Pro Request: Redirects, Header, Session
  error.html                Statische Fehlerseite, falls das Rendern selbst scheitert
  lib/
    site.ts                 Fakten: Adresse, Sitzung, Social-Links, Navigation, /links
    content/                Geteilt Client+Server: Schemas, Karten, Produkt, Zeit, Markdown, Slugs, Rechtstexte
    components/site/        Öffentliche UI (PostCard, Hero, NewsBoard, EntryArticle, Gallery, Krokki, …)
    components/studio/      Editor
    components/ui/          shadcn-svelte (per CLI gepflegt, nicht von Hand ändern)
    server/
      db/                   Drizzle-Schema + Client (auth.schema.ts ist generiert)
      services/             Gesamte DB-Logik: entries, media, feedback, invites, products, sport, instagram
      seed/                 Start-Infoseiten (nur wenn noch keine Infoseite existiert)
      auth.ts guard.ts …    Auth-Config, Zugriffsschutz, Formular-, QR- und Redirect-Hilfen
  routes/
    (site)/                 Öffentlich: Start, posts/, merch/, hochschulsport/, kummerkasten/, links/,
                            impressum/, datenschutz/, [slug] = Infoseiten (/ueber-uns, /ada, /studi-guide)
    studio/                 Redaktion (Login nötig): Inhalte, merch/, sport/; team/ und postfach/ nur für Admins
    login/ einladung/ logout/
    media/[id]  ig/[id]     Ausgabe hochgeladener bzw. Instagram-Bilder
    healthz                 Health-Check (prüft DB)
drizzle/                    SQL-Migrationen (generiert, committen!)
e2e/                        Playwright-Smoke-Tests
scripts/  assets/mascot/    Krokodil-Pipeline (siehe MASCOT.md)
```

SvelteKit-Routing: `+page.svelte` = Seite, `+page.server.ts` = Daten laden (`load`) und Formulare (`actions`), `+layout.svelte` = Rahmen um Unterseiten, `(gruppe)` taucht nicht in der URL auf, `[param]` = dynamisch.

## Datenmodell

| Tabelle                                      | Inhalt                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `entry`                                      | Posts, Events, Infoseiten (`kind`). Event-Felder nur bei `event`, `gallery` = Media-IDs. `published_at = null` → Entwurf |
| `media`                                      | Bild-Metadaten. Datei liegt als `<UPLOAD_DIR>/<id>.webp`                                                                 |
| `feedback`                                   | Kummerkasten. Auto-Löschung nach 180 Tagen                                                                               |
| `invite`                                     | Einladungen. Nur SHA-256-Hash des Tokens, 7 Tage gültig, einmalig                                                        |
| `product`                                    | Merch: Preis, `variants` (Farbe + Foto), Größen, Schnitte, aktiv/Reihenfolge                                             |
| `sport_session`                              | Wochenplan Hochschulsport (Wochentag 1 bis 7, Uhrzeit als Text)                                                          |
| `app_setting`                                | Laufzeitwerte, z. B. erneuerter Instagram-Token                                                                          |
| `user`, `session`, `account`, `verification` | Better Auth (generiert)                                                                                                  |

Die Karte eines Posts (`entry.card`, JSONB) beschreibt nur Vorlage, Farbe und Text. Gerendert wird sie von `PostCard.svelte`, damit sie überall gleich aussieht und ohne Bilddateien auskommt. Events erscheinen wie Posts in den News; das nächste Event bekommt auf der Startseite einen Countdown.

Zeiten werden in UTC gespeichert und in `Europe/Berlin` angezeigt bzw. eingegeben (`content/time.ts`).

## Sicherheit

- Kein öffentlicher Login-Link, keine Registrierung. Accounts nur per Einladung. Rollen: `admin`, `user` (Redaktion)
- Passwörter ≥ 12 Zeichen, Login-Rate-Limit (Better Auth), Sessions 14 Tage, Secure-Cookies bei HTTPS
- Strikte CSP mit Nonces, `frame-ancestors 'none'`, nosniff, HSTS, eingeloggte Seiten `no-store`
- Markdown: rohes HTML wird escaped, Links nur `http(s)`/`mailto`/`tel`/relativ, Bilder nur `https:`, `/media/`, `/img/`
- Uploads werden immer neu als WebP kodiert (max. 2000 px, ohne EXIF/GPS), nie roh ausgeliefert
- Kummerkasten: Honeypot, Zeitfalle, Rate-Limit pro IP im RAM; IP wird nicht gespeichert
- CSRF: SvelteKit-Origin-Check für alle Formulare

## Design

- Farben: DHBW-Rot `#E2001A` und Grau `#5C6971` auf `#F7F7F7`, Pastelltöne nur in Post-Karten. Tokens in `routes/layout.css`
- Schriften (alle OFL, selbst gehostet via fontsource, kein Google-CDN): Bricolage Grotesque (Headlines, condensed), Instrument Serif (Zitate), Gochi Hand (Notizen)
- Canva-Inspiration: Karten wie Insta-Posts, Handschrift-Notizen, Papierstapel (`PaperStack`), wenig Boxen

## Entscheidungen

- **Markdown statt mdsvex:** Inhalte kommen zur Laufzeit aus der DB, mdsvex kompiliert nur zur Build-Zeit. `content/markdown.ts` (marked) rendert sicher
- **Instagram serverseitig:** Bilder werden auf unserem Server gecacht, Besucher laden nichts von Meta, deshalb kein Cookie-Banner nötig
- **Login versteckt:** Redakteur*innen gehen direkt auf `/login`, danach erscheint auf jeder Seite eine Bearbeiten-Leiste

## Erweiterungspunkte

- **Instagram-Feed:** `services/instagram.ts` holt alle 30 Min die neuesten Posts (Token in `INSTAGRAM_TOKEN`, wird wöchentlich erneuert und in `app_setting` gespeichert). Bilder unter `<UPLOAD_DIR>/instagram`. Ohne Token bleibt der Bereich aus
- **Maskottchen Krokki:** Sticker in `static/img/croc/`, gebaut von `pnpm mascot`, Größen in `content/krokki-poses.json`. Einsatz über `components/site/Krokki.svelte` und `pickPose()` (`content/krokki.ts`), höchstens einmal pro Seite; aktuell im Kummerkasten, auf der AdA-Seite, beim Hochschulsport, beim Merch und auf der 404-Seite (schaut hinter der 404 hervor). Am Handy steht Krokki im Textfluss, erst auf großen Bildschirmen daneben. Neue Posen: [MASCOT.md](MASCOT.md)
- **pretix:** Heute `ticketUrl` pro Event. Später ein Service `server/services/pretix.ts`, der Events per pretix-API liest und `entry` synchronisiert. UI bleibt gleich
- **Neue Kartenvorlage:** `CARD_TEMPLATES` in `content/card.ts` + Zweig in `PostCard.svelte`
- **Neue Farbe:** `CARD_TONES` + `content/tones.ts` + Token in `routes/layout.css`
