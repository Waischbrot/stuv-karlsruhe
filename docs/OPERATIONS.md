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

Update: `docker compose pull app && docker compose --profile app up -d`.

| Variable                | Pflicht | Zweck                                                                      |
| ----------------------- | ------- | -------------------------------------------------------------------------- |
| `ORIGIN`                | ja      | Öffentliche URL mit `https://`, z. B. `https://stuv-karlsruhe.de`          |
| `BETTER_AUTH_SECRET`    | ja      | Session-Secret, mind. 32 Zeichen, `openssl rand -base64 32`                |
| `POSTGRES_PASSWORD`     | ja      | DB-Passwort, `openssl rand -hex 24` (URL-sicher, landet in `DATABASE_URL`) |
| `DOMAIN`                | Proxy   | Domain für Caddy/HTTPS                                                     |
| `BOOTSTRAP_ADMIN_EMAIL` | einmal  | Loggt beim ersten Start einen Admin-Einladungslink                         |
| `INSTAGRAM_TOKEN`       | nein    | Instagram-Feed auf der Startseite                                          |

Ohne `POSTGRES_PASSWORD` bricht jeder `docker compose`-Befehl ab. Lokal setzt `pnpm db:start` `stuv` als Standard.

Volumes: `pgdata` (Datenbank), `uploads` (Bilder), `caddy` (Zertifikate).

### ORIGIN

`ORIGIN` ist die einzige Quelle für absolute URLs: Canonical, `og:url`, JSON-LD, `sitemap.xml`, `robots.txt` und Einladungslinks (`src/lib/server/origin.ts`, ohne `ORIGIN` gilt der Origin des Requests). Außerdem prüft SvelteKit Formulare gegen `ORIGIN` (CSRF). Steht hier noch `http://` oder eine alte Domain, schlagen Logins und Formulare fehl und Suchmaschinen sehen falsche URLs.

### Proxy und Besucher-IP

Die App läuft immer hinter einem Reverse Proxy, der Port ist nur an `127.0.0.1` gebunden. `compose.yaml` setzt `ADDRESS_HEADER=X-Forwarded-For` und `XFF_DEPTH=1`: Die App nimmt den letzten Eintrag in `X-Forwarded-For`, also den, den der direkt davorliegende Proxy gesetzt hat. Das Rate-Limit (Login, Kummerkasten) hängt daran. Läuft ein anderer Proxy als Caddy davor, muss er `X-Forwarded-For` setzen bzw. anhängen; bei mehreren Proxys hintereinander `XFF_DEPTH` erhöhen. Ohne Proxy davor kann jeder Besucher seine IP fälschen.

### Start, Migrationen, erster Admin

Beim Start führt die App die SQL-Migrationen aus `drizzle/` aus und legt Seed-Inhalte an. Deshalb immer nur **eine** App-Instanz (keine Replicas), sonst laufen Migrationen parallel.

Ist `BOOTSTRAP_ADMIN_EMAIL` gesetzt und gibt es noch keinen Account, steht ein Einladungslink im Log:

```bash
docker compose logs app | grep -A1 bootstrap
```

Der Link ist **1 Stunde** gültig und einmalig. Abgelaufen: App neu starten (`docker compose restart app`), dann wird ein neuer geloggt. Danach `BOOTSTRAP_ADMIN_EMAIL` leeren.

### Härtung

- App-Container: `read_only`, nur `/tmp` (tmpfs) und das `uploads`-Volume sind beschreibbar, `cap_drop: ALL`, `no-new-privileges`, läuft als User `node`
- Healthcheck auf `/healthz` (prüft auch die DB). Caddy startet erst, wenn die App healthy ist
- Images auf Minor-Version gepinnt (`caddy:2.11-alpine`); Postgres auf die Major-Version (`postgres:18-alpine`), weil Minor-Releases dort nur Fehler- und Sicherheitskorrekturen sind
- Im Image gesetzt: `BODY_SIZE_LIMIT=16M` für Foto-Uploads bis 15 MB. Alle anderen Routen lehnen Anfragen über 1 MB mit 413 ab (`hooks.server.ts`)
- CSP `img-src 'self' data: blob:`: externe Bilder werden nicht geladen

### Logs und Datenschutz

Caddy läuft als `caddy reverse-proxy` ohne `--access-log`, schreibt also keine Access-Logs und damit keine IP-Adressen (wichtig für den anonymen Kummerkasten). Die App loggt keine IPs. Wer Access-Logs einschaltet oder einen anderen Proxy nutzt, muss `/kummerkasten` davon ausnehmen oder IPs kürzen, z. B. im Caddyfile:

```caddyfile
log {
	format filter {
		request>remote_ip ip_mask 16 32
		request>client_ip ip_mask 16 32
		request>headers>X-Forwarded-For delete
	}
}
```

### Bilder

`/media/<id>?w=400|800|1200` liefert verkleinerte WebP-Varianten, einmal erzeugt und als `<UPLOAD_DIR>/<id>.w<w>.webp` neben dem Original gecacht. Link-Vorschauen liegen als `<id>.og.jpg` daneben. Alles davon steckt im Backup des `uploads`-Volumes; Varianten dürfen gelöscht werden und entstehen neu.

## Backup

```bash
docker compose exec db pg_dump -U stuv stuv | gzip > backup-$(date +%F).sql.gz
docker run --rm -v stuv_uploads:/u -v "$PWD":/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .
```

## Go-live-Checkliste

- [ ] Steuer-IDs im Impressum aus legal.dhbw-asta.de/impressum übernehmen (`src/lib/content/legal/impressum.md`, Platzhalter `[REDACTED-SEE-SOURCE]`)
- [ ] Hoster in `src/lib/content/legal/datenschutz-ergaenzung.md` eintragen, Ergänzung vom AStA/DSB freigeben lassen
- [ ] Echte WhatsApp-Links (Sportgruppe, Merch-Bestellungen) in `src/lib/site.ts` eintragen (aktuell Platzhalter)
- [ ] Inhalte prüfen: Sportarten (Studio → Sport), Merch-Preise, AdA-Preise, Studi-Guide, Über uns
- [ ] DNS auf den neuen Server, `ORIGIN` mit `https://` setzen
- [ ] Erste Admin-Person über den Bootstrap-Link einladen (1 Stunde gültig), danach `BOOTSTRAP_ADMIN_EMAIL` leeren
- [ ] Optional: `INSTAGRAM_TOKEN` setzen (Profikonto, Meta-App mit Instagram-Login, Berechtigung `instagram_business_basic`)
- [ ] Backup-Cronjob einrichten
- [ ] Google Search Console: Domain bestätigen, `https://stuv-karlsruhe.de/sitemap.xml` einreichen. Danach Link-Vorschau testen, z. B. Link in WhatsApp an sich selbst schicken
- [ ] pretix-Footer: Impressum/Datenschutz-Links zeigen danach automatisch auf die neuen Seiten (alte URLs werden umgeleitet)
