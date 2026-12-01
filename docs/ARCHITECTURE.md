# Architektur

## Grundsätze

- **Eine App, ein Container, eine DB.** Kein CMS, kein externer Dienst zur Laufzeit.
- **Server ist die Wahrheit.** Jede Eingabe wird serverseitig mit zod validiert (`src/lib/content/entry.ts`).
- **Inhalte ≠ Code.** Redaktion pflegt Posts, Events, Infoseiten in der DB. Rechtstexte und Site-Fakten liegen im Code (Review-Pflicht).

## Ordnerstruktur

```
src/
  env.ts                    Alle Env-Variablen (typisiert, validiert beim Start)
  hooks.server.ts           Start: Migration, Seed, Bootstrap-Invite. Pro Request: Redirects, Header, Session
  lib/
    site.ts                 Statische Fakten: Adresse, Sitzung, Navigation, /links
    content/                Geteilt Client+Server: Schemas, Karten, Zeit, Markdown, Slugs, Rechtstexte
    components/site/        Öffentliche UI (PostCard, Hero, Countdown, …)
    components/studio/      Editor
    components/ui/          shadcn-svelte (per CLI gepflegt, nicht von Hand ändern)
    server/
      db/                   Drizzle-Schema + Client (auth.schema.ts ist generiert)
      services/             Gesamte DB-Logik: entries, media, feedback, invites
      seed/                 Startinhalte der Infoseiten (nur wenn noch keine existieren)
      auth.ts guard.ts …    Auth-Config, Zugriffsschutz, Hilfen
  routes/
    (site)/                 Öffentliche Seiten. [slug] = Infoseiten (/merch, /ada, …)
    studio/                 Redaktion (Login nötig). team/ und postfach/ nur für Admins
    login/ einladung/ logout/
    media/[id]              Ausgabe hochgeladener Bilder
    healthz                 Health-Check (prüft DB)
drizzle/                    SQL-Migrationen (generiert, committen!)
e2e/                        Playwright-Smoke-Tests
```

SvelteKit-Routing: `+page.svelte` = Seite, `+page.server.ts` = Daten laden (`load`) und Formulare (`actions`), `+layout.svelte` = Rahmen um Unterseiten, `(gruppe)` taucht nicht in der URL auf, `[param]` = dynamisch.

## Datenmodell

| Tabelle                                      | Inhalt                                                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `entry`                                      | Posts, Events, Infoseiten (`kind`). Event-Felder nur bei `event`. `published_at = null` → Entwurf |
| `media`                                      | Bild-Metadaten. Datei liegt als `<UPLOAD_DIR>/<id>.webp`                                          |
| `feedback`                                   | Kummerkasten. Auto-Löschung nach 180 Tagen                                                        |
| `invite`                                     | Einladungen. Nur SHA-256-Hash des Tokens, 7 Tage gültig, einmalig                                 |
| `product`                                    | Merch-Produkte (/merch). Bild als Pfad `/media/<id>` oder `/img/...`                              |
| `sport_session`                              | Wochenplan Hochschulsport (Wochentag 1 bis 7, Uhrzeit als Text)                                   |
| `app_setting`                                | Laufzeitwerte, z. B. erneuerter Instagram-Token                                                   |
| `user`, `session`, `account`, `verification` | Better Auth (generiert)                                                                           |

Die Karte eines Posts (`entry.card`, JSONB) beschreibt nur Vorlage, Farbe und Text. Gerendert wird sie von `PostCard.svelte`, damit sie überall gleich aussieht und ohne Bilddateien auskommt.

Zeiten werden in UTC gespeichert und in `Europe/Berlin` angezeigt bzw. eingegeben (`content/time.ts`).

## Sicherheit

- Kein öffentlicher Login-Link, keine Registrierung. Accounts nur per Einladung. Rollen: `admin`, `user` (Redaktion)
- Passwörter ≥ 12 Zeichen, Login-Rate-Limit (Better Auth), Sessions 14 Tage, Secure-Cookies bei HTTPS
- Strikte CSP mit Nonces, `frame-ancestors 'none'`, nosniff, HSTS, eingeloggte Seiten `no-store`
- Markdown: rohes HTML wird escaped, Links nur `http(s)`/`mailto`/`tel`/relativ, Bilder nur `https:`, `/media/`, `/img/`
- Uploads werden immer neu als WebP kodiert (max. 2000 px, ohne EXIF/GPS), nie roh ausgeliefert
- Kummerkasten: Honeypot, Zeitfalle, Rate-Limit pro IP im RAM; IP wird nicht gespeichert
- CSRF: SvelteKit-Origin-Check für alle Formulare

## Erweiterungspunkte

- **Instagram-Feed:** `services/instagram.ts` holt alle 30 Min die neuesten Posts (Instagram API, Token in `INSTAGRAM_TOKEN`, wird wöchentlich erneuert und in `app_setting` gespeichert). Bilder liegen unter `<UPLOAD_DIR>/instagram`, ausgeliefert über `/ig/[id]`. Ohne Token bleibt der Bereich aus.
- **Maskottchen Krokki:** Artwork aus den StuV-Instagram-Posts (`assets/mascot/croc-hoodie.png`). `node scripts/build-mascot.mjs` erzeugt die Sticker-Posen in `static/img/croc/` (Büsten mit Requisiten: `sign`, `letter`, `ball`, `party`, `sunglasses`, `megaphone`, `cap`, `coffee`, `bubble`; Ganzkörper aus weiteren Insta-Posts: `cards`, `cheer`; einzelne Posen: `node scripts/build-mascot.mjs <pose>`). Infoseiten bekommen ihre Pose über `site.pageMascot`. Einsatz über `components/site/Krokki.svelte`, höchstens einmal pro Seite. Canva-Baustein: `PaperStack`.
- **pretix:** Heute `ticketUrl` pro Event. Später ein Service `server/services/pretix.ts`, der Events per pretix-API liest und `entry` synchronisiert. UI bleibt gleich.
- **Neue Kartenvorlage:** `CARD_TEMPLATES` in `content/card.ts` + Zweig in `PostCard.svelte`.
- **Neue Farbe:** `CARD_TONES` + `content/tones.ts` + Token in `routes/layout.css`.
