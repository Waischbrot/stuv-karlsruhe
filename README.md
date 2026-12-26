# StuV Karlsruhe

Website der Studierendenvertretung der DHBW Karlsruhe: eine schnelle, mobile-first Seite im Instagram-Look und ein verstecktes Studio, in dem das Marketing alles selbst pflegt.

> Work in progress. Noch nicht live, Funktionen und Struktur können sich ändern.

**Stack:** SvelteKit 3 · Svelte 5 · TypeScript · Tailwind 4 · shadcn-svelte · Drizzle + Postgres · Better Auth · Docker

## Was die Seite kann

- **Startseite:** Hero, Countdown zum nächsten Event (mit Ticket-Link), News-Pinnwand, Instagram-Feed
- **News:** Posts und Events als Instagram-artige Karten im Feed, Beitragsseite als Artikel mit Bildern im Text, Kalender-Datei für Events
- **Infoseiten:** Über uns, AdA-Schein, Studi-Guide (im Studio editierbar)
- **Merch** mit Farbvarianten und Bestellung per WhatsApp/Instagram, **Hochschulsport** mit allen Sportarten, **Kummerkasten** (anonym), `/links` für die Insta-Bio
- **Studio** (`/login`, nirgends verlinkt): Editor mit Live-Vorschau, Merch, Sport, Team-Einladungen, Kummerkasten-Postfach
- Impressum, Datenschutz, Weiterleitungen der alten WordPress-URLs
- Google-tauglich: Meta-Tags, schema.org, Sitemap, Link-Vorschauen für WhatsApp und Discord. Keine Cookies für Besucher*innen, daher kein Cookie-Banner

## Schnellstart

```bash
cp .env.example .env              # BETTER_AUTH_SECRET setzen: openssl rand -base64 32
pnpm install
pnpm db:start                     # Postgres in Docker
pnpm dev                          # http://localhost:5173
```

Beim Start laufen Migrationen und Seed automatisch. Ist `BOOTSTRAP_ADMIN_EMAIL` gesetzt und gibt es noch keinen User, steht ein Admin-Einladungslink im Log.

## Befehle

| Befehl                           | Zweck                                                  |
| -------------------------------- | ------------------------------------------------------ |
| `pnpm dev`                       | Dev-Server                                             |
| `pnpm lint` / `pnpm format`      | Prettier + ESLint                                      |
| `pnpm check`                     | Typecheck                                              |
| `pnpm vitest`                    | Unit-Tests                                             |
| `pnpm test:e2e`                  | Playwright-Smoke-Tests (braucht laufende DB)           |
| `pnpm db:generate --name <name>` | Migration aus Schema-Änderung erzeugen                 |
| `pnpm db:studio`                 | DB im Browser ansehen                                  |
| `pnpm mascot`                    | Krokodil-Posen freistellen und bauen (siehe MASCOT.md) |

Fehlerseiten ansehen (nur im Dev-Modus): `/fehler/404`, `/fehler/500` usw.

## Doku

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): Aufbau, Datenmodell, Sicherheit, Entscheidungen
- [docs/OPERATIONS.md](docs/OPERATIONS.md): Deployment, CI/CD, Backups, Go-live-Checkliste
- [docs/EDITING.md](docs/EDITING.md): Anleitung für die Redaktion
- [docs/MASCOT.md](docs/MASCOT.md): Neue Krokodil-Posen generieren und einbinden
- [docs/WORKFLOW.md](docs/WORKFLOW.md): Entwicklungsprozess (Anforderung bis Release)
- [AGENTS.md](AGENTS.md): Regeln für Coding-Agents

## Lizenz

Code unter [MIT](LICENSE). Logos, Maskottchen, Fotos und Texte der StuV Karlsruhe sind davon ausgenommen und dürfen nicht ohne Erlaubnis weiterverwendet werden.
