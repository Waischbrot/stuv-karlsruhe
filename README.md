# StuV Karlsruhe

Website der Studierendenvertretung der DHBW Karlsruhe. Öffentliche Seite + verstecktes Studio, in dem das Marketing Posts, Events und Infoseiten pflegt.

**Stack:** SvelteKit 3 · Svelte 5 · TypeScript · Tailwind 4 · shadcn-svelte · Drizzle + Postgres · Better Auth · Docker

## Schnellstart

```bash
cp .env.example .env              # BETTER_AUTH_SECRET setzen: openssl rand -base64 32
pnpm install
pnpm db:start                     # Postgres in Docker
pnpm dev                          # http://localhost:5173
```

Beim ersten Start laufen Migrationen und Seed automatisch. Ist `BOOTSTRAP_ADMIN_EMAIL` gesetzt und gibt es noch keinen User, steht ein Admin-Einladungslink im Log.

## Befehle

| Befehl                           | Zweck                                        |
| -------------------------------- | -------------------------------------------- |
| `pnpm dev`                       | Dev-Server                                   |
| `pnpm lint` / `pnpm format`      | Prettier + ESLint                            |
| `pnpm check`                     | Typecheck                                    |
| `pnpm vitest`                    | Unit-Tests                                   |
| `pnpm test:e2e`                  | Playwright-Smoke-Tests (braucht laufende DB) |
| `pnpm db:generate --name <name>` | Migration aus Schema-Änderung erzeugen       |
| `pnpm db:studio`                 | DB im Browser ansehen                        |

## Doku

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): Aufbau, Datenmodell, Sicherheit
- [docs/OPERATIONS.md](docs/OPERATIONS.md): Deployment, Backups, Go-live-Checkliste
- [docs/EDITING.md](docs/EDITING.md): Anleitung für Redakteur*innen
- [docs/MASCOT.md](docs/MASCOT.md): Neue Krokodil-Posen generieren und einbinden
- [docs/WORKFLOW.md](docs/WORKFLOW.md): Entwicklungsprozess (Anforderung bis Release)
- [AGENTS.md](AGENTS.md): Regeln für Coding-Agents
