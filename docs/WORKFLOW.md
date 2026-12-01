# Entwicklungs-Workflow

Ziel: schnell und hochwertig mit KI-Agents arbeiten. Ein starkes Modell plant und prüft, kleine Modelle setzen klar umrissene Pakete um.

```
1 Anforderung → 2 Architektur → 3 Pakete → 4 Umsetzung → 5 Review → 6 Test + Doku → 7 Release
   Mensch          starkes Modell   starkes    kleines        kleines +     CI           Mensch
                                    Modell     Modell         Mensch
```

## 1. Anforderung (Mensch)

Ein Issue pro Feature: Wer will was, warum, was ist **nicht** Teil davon. Offene Fragen sofort klären, nicht raten.

## 2. Architektur (starkes Modell, Mensch gibt frei)

Nur wenn sich Datenmodell, Routen oder Sicherheit ändern. Ergebnis: ein Absatz in `docs/ARCHITECTURE.md` oder ein ADR unter `docs/adr/NNN-titel.md` (Kontext, Entscheidung, Konsequenzen; max. 1 Seite).

## 3. Pakete schneiden (starkes Modell)

Jedes Paket ist in sich abgeschlossen, ≤ ~300 Zeilen Diff, und hat **eine** Verantwortung. Vorlage:

```md
### Paket: <Name>

Ziel: <ein Satz>
Dateien: <anlegen / ändern, exakte Pfade>
Schnittstellen: <Funktionssignaturen, Typen, Props, die andere Pakete erwarten>
Nicht anfassen: <Dateien/Bereiche>
Akzeptanzkriterien:

- [ ] <prüfbar, z.B. "Event ohne Start → Fehlermeldung 'Events brauchen einen Start'">
      Tests: <welche Unit/E2E-Tests neu oder angepasst>
```

Pakete ohne gegenseitige Abhängigkeit laufen parallel (eigene Branches oder Worktrees).

## 4. Umsetzung (kleines Modell)

Bekommt: Paket-Text + `AGENTS.md`. Arbeitet auf Branch `feat/<paket>`. Fertig heißt: `pnpm lint && pnpm check && pnpm vitest --run` grün.

## 5. Review (kleines Modell, dann Mensch)

Ein **anderes** Modell bzw. eine frische Session prüft den Diff gegen die Akzeptanzkriterien und diese Checkliste:

- Server validiert alle Eingaben? Zugriffsschutz (`requireUser`/`requireAdmin`) in jeder Action?
- Keine neue Abhängigkeit ohne Grund? Kein Code außerhalb der genannten Dateien?
- Logik im Service (`server/services`), nicht in Routen oder Komponenten?
- Texte deutsch, du-Form, ohne Füllsätze? Mobil geprüft?
- Tests decken die Akzeptanzkriterien ab?

Der Mensch schaut nur noch auf die Findings und auf die UI.

## 6. Test + Doku (CI erzwingt)

CI: Lint, Typecheck, Unit, E2E gegen echte Postgres. Doku nur ändern, wenn sich Verhalten, Befehle oder Struktur ändern. Kurz halten.

## 7. Release (Mensch)

Merge nach `main` → CI baut das Image und pusht nach ghcr (`latest` + `sha-<kurz>`, die 10 neuesten bleiben). Auf dem Server: `docker compose pull app && docker compose --profile app up -d`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/de/): `feat(scope): …`, `fix: …`, `docs: …`, `chore: …`, `refactor: …`, `test: …`. Ein Commit = eine logische Änderung. Body erklärt das Warum, nicht das Was.
