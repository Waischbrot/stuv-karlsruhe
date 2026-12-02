# Regeln für Coding-Agents

Lies zuerst `docs/ARCHITECTURE.md`. Arbeite nur an den Dateien deines Pakets.

## Konventionen

- SvelteKit 3: Imports über `#lib/...` mit Dateiendung (`#lib/site.ts`). Env nur über `src/env.ts` → `$app/env/private`
- Svelte 5 Runes (`$state`, `$derived`, `$props`). Keine Stores für lokalen State
- DB-Zugriff nur in `src/lib/server/services/*`. Routen rufen Services auf
- Eingaben: zod-Schema in `src/lib/content/*`, serverseitig `safeParse`. FormData-Felder über `text()` aus `server/form.ts`
- Jede Studio-Action beginnt mit `requireUser(locals)` bzw. `requireAdmin(locals)`
- UI: Tailwind + shadcn-svelte (`#lib/components/ui`, nur per `pnpm dlx shadcn-svelte add`). Farben nur über Tokens aus `routes/layout.css`
- Design: StuV-Logo, Bricolage Grotesque (Headlines condensed, uppercase), Instrument Serif für Zitate, Gochi Hand für Notizen. Wenig Boxen, Inhalte direkt auf der Fläche. Mobile first
- Texte: Deutsch, du-Form, sachlich. Keine Gedankenstriche, keine Emojis, keine Slogans
- Maskottchen nur über `<Krokki pose={pickPose(...)} />`, höchstens eins pro Seite, am Handy nie über Text
- Schema geändert → `pnpm db:generate --name <was>` und Migration committen

## Vor dem Abgeben

```bash
pnpm format && pnpm lint && pnpm check && pnpm vitest --run
```

E2E (`pnpm test:e2e`) braucht eine laufende DB (`pnpm db:start`).
