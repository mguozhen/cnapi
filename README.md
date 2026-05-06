# CNAPI

> 200+ AI models, one API, lowest prices on the net.

OpenAI/Anthropic-SDK-compatible gateway with magic-link auth, multi-provider failover, and per-key rate limiting. Drop-in replacement for `api.anthropic.com` and `api.openai.com`.

🌐 **Live**: [cnapi.io](https://cnapi.io) · [中文](https://cnapi.io/zh) · [日本語](https://cnapi.io/ja) · [Español](https://cnapi.io/es)

---

## Architecture

```
              ┌─────────────────────────────────────┐
   user ────► │  Vercel  (cnapi.io)                 │
              │  - Next.js landing + dashboard      │
              │  - /v1/messages Anthropic proxy     │
              │  - Magic-link auth (Resend)         │
              │  - Rate limit + usage logs (Upstash)│
              └────────┬────────────────┬───────────┘
                       │                │
                       │                ▼
                       │     ┌──────────────────┐
                       │     │  Upstash Redis    │
                       │     │  - rate limits    │
                       │     │  - usage logs     │
                       │     │  - failover stats │
                       │     └──────────────────┘
                       ▼
              ┌─────────────────────────────────────┐
              │  Railway  (api.cnapi.io)            │
              │  - one-api gateway                  │
              │  - user / api-key store             │
              │  - admin panel                      │
              └────────┬────────────────────────────┘
                       │ failover chain
              ┌────────┴────────┬────────────────┐
              ▼                 ▼                ▼
       primary upstream   fallback-1       fallback-2
       (claude-local)     (anthropic-     (openrouter,
                          direct)          etc.)
```

---

## Project layout

```
cnapi/
├── web/                    Next.js 16 App Router (Vercel)
│   ├── src/app/
│   │   ├── page.tsx                landing (English)
│   │   ├── zh|ja|es/page.tsx       localized homepages
│   │   ├── login/                  magic-link entry
│   │   ├── auth/verify/            magic-link callback
│   │   ├── dashboard/              keys + usage UI
│   │   ├── api/auth/{send-link,verify,me,logout}/
│   │   ├── api/keys/
│   │   ├── api/usage/
│   │   └── v1/messages/            Anthropic Messages API proxy
│   ├── src/components/LandingPage.tsx
│   ├── src/lib/
│   │   ├── auth.ts                 JWT cookie session
│   │   ├── magic-link.ts           magic-link signing + Resend send
│   │   ├── oneapi.ts               one-api admin client
│   │   ├── redis.ts                Upstash + ratelimit clients
│   │   ├── upstreams.ts            failover policy
│   │   ├── messages/               i18n strings (en/zh/ja/es)
│   │   └── models-catalog.ts       homepage model catalog
│   ├── package.json
│   └── vercel.json
└── gateway/                one-api Docker on Railway
    ├── Dockerfile
    └── railway.toml
```

---

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Frontend | Next.js 16 + App Router + Tailwind 4 | SSR, edge functions, i18n via routes |
| Hosting | Vercel | Free tier, fast CDN, serverless functions |
| Gateway | one-api (forked) | Battle-tested user/key store, MIT license |
| Gateway hosting | Railway | $5/mo, persistent volume, easy CI |
| KV / cache | Upstash Redis | Free tier, REST API works from edge |
| Email | Resend | 100/day free, generous quota |
| DNS / TLS | Cloudflare | Free, API-driven |
| Auth | Magic links + JWT cookies | Passwordless, secure, no SMS bills |

---

## Local development

```bash
# Web
cd web
cp .env.example .env.local        # fill in keys
npm install
npm run dev                       # http://localhost:3000

# Gateway (Docker)
cd gateway
docker build -t cnapi-gateway .
docker run -p 3000:3000 -v cnapi-data:/data cnapi-gateway
```

You'll need:
- A running [one-api](https://github.com/songquanpeng/one-api) instance (or use the Docker image as gateway)
- A [Resend](https://resend.com) account (or leave `RESEND_API_KEY` empty for stub mode)
- An [Upstash Redis](https://upstash.com) instance (or set up via Vercel marketplace)
- An Anthropic API key (or any Anthropic-compatible upstream — see `CLAUDE_PROVIDERS`)

---

## Deploy

```bash
# Provision Upstash KV via Vercel marketplace
cd web
npx vercel integration accept-terms upstash --yes
npx vercel integration add upstash/upstash-kv

# Deploy
npx vercel --prod
```

Detailed walkthrough: [DEPLOY.md](./DEPLOY.md)

---

## Features

- **Multi-provider failover** — if primary upstream times out / 5xxs, auto-retry the next configured provider. Header `x-served-by` shows which one served.
- **Sliding-window rate limit** — per-key (60/min) + per-IP (120/min) via `@upstash/ratelimit`. Shared across all serverless instances.
- **Usage tracking** — every successful proxy call writes a sorted-set entry to `usage:{userId}` in Upstash + per-day aggregate counter.
- **Magic-link auth** — passwordless, 15-min token expiry, auto-account-creation on first login.
- **Admin shortcut** — emails in `ADMIN_EMAILS` skip the magic-link step and go straight to dashboard.
- **Invite-code beta gate** — new accounts must present a code from `INVITE_CODES`. Existing users + admins skip.
- **Server-side dashboard auth** — `/dashboard` is a server component; unauthenticated visitors get 307 → `/login` at the edge.
- **i18n** — English / 简体中文 / 日本語 / Español, route-prefixed (`/`, `/zh`, `/ja`, `/es`) with `hreflang` metadata.

---

## Env vars

See [`web/.env.example`](./web/.env.example) for the full list. Critical ones:

| Var | Required | Purpose |
|-----|----------|---------|
| `JWT_SECRET` | ✅ | Sign session cookies + magic links |
| `ONEAPI_URL` + `ONEAPI_ADMIN_TOKEN` | ✅ | Gateway connection |
| `CLAUDE_ENDPOINT` + `CLAUDE_MASTER_TOKEN` | ✅ | Primary upstream |
| `CLAUDE_FALLBACK_ENDPOINT` + `CLAUDE_FALLBACK_TOKEN` | optional | Auto-failover |
| `KV_REST_API_URL` + `KV_REST_API_TOKEN` | ✅ | Upstash (auto-set by Vercel marketplace) |
| `RESEND_API_KEY` | optional | Real email; without it, falls back to debug-link mode |
| `ADMIN_EMAILS` | optional | Comma-separated emails that bypass auth |
| `INVITE_CODES` | optional | Comma-separated valid invite codes |

---

## License

MIT.
