# Raspberry Pi へのデプロイ

LPは、PiのTailscale IPの3000番ポートで動きます。RunSchedulerは、tailnet内の `APP_ORIGIN`（`https://<machine>.<tailnet>.ts.net:8443`）で動きます。

## 構成

- Tailscale Serve が8443番ポートでHTTPSを終端し、`127.0.0.1:3001` のNext.jsへ転送します。
- Next.jsは `/api/*` を `127.0.0.1:3002` のRailsへ転送します。
- RailsとPostgreSQLはDocker Composeで動かします。Dockerが公開するポートは、ループバック（127.0.0.1）に限定したRailsのポートだけです。

## 環境変数

1. `deploy/.env.example` を `deploy/.env` にコピーし、`DB_PASSWORD`・`RAILS_MASTER_KEY`・`SECRET_KEY_BASE`・`APP_ORIGIN` を設定します。
   - `RAILS_MASTER_KEY` は、`backend/config/credentials.yml.enc` を復号できるキーにしてください。Google OAuth と OpenAI の認証情報はこのファイルに入っています。
2. ビルドの前に、`deploy/frontend.env.example` を `frontend/.env.production` にコピーし、ホスト部分を `APP_ORIGIN` に置き換えます。

この2つの実ファイルはGitに入れず、権限を `600` にしてください。

## Google OAuth

Google OAuth クライアントには、次のリダイレクトURIをそのまま許可してください。

`<APP_ORIGIN>/api/auth/google_oauth2/callback`

## 起動（Pi上で実行）

```sh
cd ~/RunScheduler/deploy
sudo docker compose --env-file .env -f docker-compose.pi.yml up -d --build
sudo systemctl enable --now runscheduler-frontend.service
sudo tailscale serve --bg --yes --https=8443 http://127.0.0.1:3001
```

フロントエンドは `~/RunScheduler/frontend` で `corepack pnpm install --frozen-lockfile && corepack pnpm build` を実行してビルドします。systemdのユニットは `deploy/runscheduler-frontend.service` です。

## 動作確認

`<APP_ORIGIN>/api/health` とホーム画面が開けることを確認します。アプリにアクセスできるのは、同じtailnetに参加している端末だけです。
