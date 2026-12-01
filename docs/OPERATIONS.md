# Betrieb

## Deployment (Docker Compose)

Image: `ghcr.io/waischbrot/stuv-karlsruhe:latest` (CI baut bei jedem Push auf `main`).

```bash
cp .env.example .env    # ORIGIN=https://stuv-karlsruhe.de, BETTER_AUTH_SECRET, POSTGRES_PASSWORD, BOOTSTRAP_ADMIN_EMAIL
docker compose --profile app up -d                  # App + DB, App auf 127.0.0.1:3000
docker compose --profile app --profile proxy up -d  # zusätzlich Caddy mit automatischem HTTPS
docker compose logs app | grep bootstrap            # erster Admin-Einladungslink
```

Update: `docker compose pull app && docker compose --profile app up -d`. Migrationen laufen beim Start automatisch.

Volumes: `pgdata` (Datenbank), `uploads` (Bilder), `caddy` (Zertifikate).

## Backup

```bash
docker compose exec db pg_dump -U stuv stuv | gzip > backup-$(date +%F).sql.gz
docker run --rm -v stuv_uploads:/u -v "$PWD":/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .
```

## Go-live-Checkliste

- [ ] Steuer-IDs im Impressum aus legal.dhbw-asta.de/impressum übernehmen (`src/lib/content/legal/impressum.md`, Platzhalter `[REDACTED-SEE-SOURCE]`)
- [ ] Hoster in `src/lib/content/legal/datenschutz-ergaenzung.md` eintragen, Ergänzung vom AStA/DSB freigeben lassen
- [ ] Inhalte der Infoseiten prüfen (Sporttermine, AdA-Preise, Merch-Preise, WhatsApp-Zugang)
- [ ] DNS auf neuen Server, `ORIGIN` mit `https://` setzen
- [ ] pretix-Footer: Impressum/Datenschutz-Links zeigen dann automatisch auf die neuen Seiten
- [ ] Erste Admin-Person einladen, danach `BOOTSTRAP_ADMIN_EMAIL` leeren
- [ ] Echte WhatsApp-Links (Sportgruppe, Merch-Bestellungen) in `src/lib/site.ts` eintragen (aktuell Platzhalter)
- [ ] Optional: `INSTAGRAM_TOKEN` setzen (Instagram-Profikonto, Instagram API mit Instagram-Login, Long-lived Token)
- [ ] Backup-Cronjob einrichten
