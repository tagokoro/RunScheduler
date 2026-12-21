# Raspberry Pi deployment

The LP runs on port 3000 of the Pi's Tailscale IP. RunScheduler runs at `APP_ORIGIN`
(`https://<machine>.<tailnet>.ts.net:8443`) inside the tailnet.

- Tailscale Serve terminates HTTPS on port 8443 and proxies to Next.js on `127.0.0.1:3001`.
- Next.js rewrites `/api/*` to Rails on `127.0.0.1:3002`.
- Docker Compose runs Rails and PostgreSQL. Only Rails' local loopback port is published.

Copy `deploy/.env.example` to `deploy/.env` and set `DB_PASSWORD`, `RAILS_MASTER_KEY`,
`SECRET_KEY_BASE`, and `APP_ORIGIN`. `RAILS_MASTER_KEY` must decrypt `backend/config/credentials.yml.enc`,
which contains the Google OAuth and OpenAI credentials. Copy
`deploy/frontend.env.example` to `frontend/.env.production` and replace the host with
`APP_ORIGIN` before building.
Keep both real environment files out of Git and set mode `600`.

The Google OAuth client must allow this exact redirect URI:

`<APP_ORIGIN>/api/auth/google_oauth2/callback`

On the Pi:

```sh
cd ~/RunScheduler/deploy
sudo docker compose --env-file .env -f docker-compose.pi.yml up -d --build
sudo systemctl enable --now runscheduler-frontend.service
sudo tailscale serve --bg --yes --https=8443 http://127.0.0.1:3001
```

The frontend build is run from `~/RunScheduler/frontend` with
`corepack pnpm install --frozen-lockfile && corepack pnpm build`. Its systemd unit is
`deploy/runscheduler-frontend.service`.

Check `<APP_ORIGIN>/api/health` and the home page.
The app is only accessible to devices in the same tailnet.
