# Betrieb

## CI/CD

`.github/workflows/ci.yml`:

- **Jeder Push und Pull Request:** Lint, Typecheck, Unit-Tests, Playwright-Smoke-Tests gegen eine echte Postgres
- **Push auf `main`, wenn alles grün:** Docker-Image bauen und nach `ghcr.io/waischbrot/stuv-karlsruhe` pushen (Tags `latest` und `sha-<kurz>`). Danach werden alte Versionen gelöscht, die 10 neuesten bleiben. Keine Attestations, also keine verwaisten Image-Teile

Das Repo ist privat, damit auch das Image. Auf dem Server einmal anmelden (Personal Access Token mit `read:packages`) oder das Package in GitHub auf public stellen:

```bash
docker login ghcr.io -u Waischbrot
```

## Deployment (Docker Compose)

```bash
cp .env.example .env    # Werte siehe Tabelle
docker compose --profile app up -d                  # App + DB, App auf 127.0.0.1:3000
docker compose --profile app --profile proxy up -d  # zusätzlich Caddy mit automatischem HTTPS
docker compose logs app | grep bootstrap            # erster Admin-Einladungslink
```

Update: `docker compose pull app && docker compose --profile app up -d`. Migrationen laufen beim Start automatisch.

| Variable                | Pflicht | Zweck                                              |
| ----------------------- | ------- | -------------------------------------------------- |
| `ORIGIN`                | ja      | Öffentliche URL, z. B. `https://stuv-karlsruhe.de` |
| `BETTER_AUTH_SECRET`    | ja      | Session-Secret, `openssl rand -base64 32`          |
| `POSTGRES_PASSWORD`     | ja      | DB-Passwort (Compose baut daraus `DATABASE_URL`)   |
| `DOMAIN`                | Proxy   | Domain für Caddy/HTTPS                             |
| `BOOTSTRAP_ADMIN_EMAIL` | einmal  | Loggt beim ersten Start einen Admin-Einladungslink |
| `INSTAGRAM_TOKEN`       | nein    | Instagram-Feed auf der Startseite                  |

Volumes: `pgdata` (Datenbank), `uploads` (Bilder), `caddy` (Zertifikate).

Im Image gesetzt: `BODY_SIZE_LIMIT=16M` (Foto-Uploads bis 15 MB). In `compose.yaml`: `ADDRESS_HEADER=X-Forwarded-For` und `XFF_DEPTH=1`, weil die App immer hinter einem Proxy läuft. Läuft ein anderer Proxy als Caddy davor, muss er `X-Forwarded-For` setzen und eingehende Werte überschreiben.

## Backup

```bash
docker compose exec db pg_dump -U stuv stuv | gzip > backup-$(date +%F).sql.gz
docker run --rm -v stuv_uploads:/u -v "$PWD":/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .
```

## Go-live-Checkliste

- [ ] Steuer-IDs im Impressum aus legal.dhbw-asta.de/impressum übernehmen (`src/lib/content/legal/impressum.md`, Platzhalter `[REDACTED-SEE-SOURCE]`)
- [ ] Hoster in `src/lib/content/legal/datenschutz-ergaenzung.md` eintragen, Ergänzung vom AStA/DSB freigeben lassen
- [ ] Echte WhatsApp-Links (Sportgruppe, Merch-Bestellungen) in `src/lib/site.ts` eintragen (aktuell Platzhalter)
- [ ] Inhalte prüfen: Sportzeiten (Studio → Sport), Merch-Preise, AdA-Preise, Studi-Guide, Über uns
- [ ] DNS auf den neuen Server, `ORIGIN` mit `https://` setzen
- [ ] Erste Admin-Person einladen, danach `BOOTSTRAP_ADMIN_EMAIL` leeren
- [ ] Optional: `INSTAGRAM_TOKEN` setzen (Profikonto, Meta-App mit Instagram-Login, Berechtigung `instagram_business_basic`)
- [ ] Backup-Cronjob einrichten
- [ ] Google Search Console: Domain bestätigen, `https://stuv-karlsruhe.de/sitemap.xml` einreichen. Danach Link-Vorschau testen, z. B. Link in WhatsApp an sich selbst schicken
- [ ] pretix-Footer: Impressum/Datenschutz-Links zeigen danach automatisch auf die neuen Seiten (alte URLs werden umgeleitet)
