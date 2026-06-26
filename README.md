# AI Tech — Onboarding App

The low-ticket entry product for AI Tech Solutions. A business logs in, talks to a
conversational onboarding agent (no forms), tells it what they need, and gets their
breakdown plus a dashboard. Built per the 2026-06-25 Juan x Bryan call.

Spec: [`../AI-TECH-APP.md`](../AI-TECH-APP.md) · Tasks: [`../Meeting-Notes/2026-06-25-Juan-onboarding-app.md`](../Meeting-Notes/2026-06-25-Juan-onboarding-app.md)

## Stack

- **Next.js 14** (App Router) + **TypeScript** + **Tailwind**
- **Supabase** for auth and per-client data (Postgres + RLS)
- Onboarding agent runs on **OpenAI or OpenRouter**, using each client's own key

## What works in v1

| Area | Status |
|------|--------|
| Promo funnel landing with auto-play BSL slot + timed lead-capture popup (~45s) | Done |
| Lead capture API (`/api/leads`) | Done |
| Email/password auth + per-client login, route guard on `/app/*` | Done |
| Conversational onboarding agent (`/onboarding` + `/api/chat`) | Done |
| Use-case selection (onboarding / interview / custom) handled in-conversation | Done |
| Prompt playground: edit persona + agent prompt, plain-English rewrite, provider + own key | Done |
| Client dashboard: stats + generated assets view | Done |
| Postgres schema with RLS | Done |

## Setup

```bash
npm install
cp .env.example .env.local   # fill in Supabase + (optional) provider keys
# In the Supabase SQL editor, run supabase/schema.sql
npm run dev                  # http://localhost:3000
```

### Required env (`.env.local`)

| Var | Where |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same |
| `SUPABASE_SERVICE_ROLE_KEY` | same (server-only, used by `/api/leads`) |
| `OPENAI_API_KEY` / `OPENROUTER_API_KEY` | optional fallback for the public "try the agent" flow |

Clients paste their **own** provider key in the playground; it's stored per client so usage is billed to them.

## Routes

- `/` promo funnel · `/onboarding` try the agent · `/login` auth
- `/app` dashboard · `/app/playground` prompt control
- `/api/chat` · `/api/prompt` · `/api/leads` · `/auth/signout`

## Replace before launch

- Drop the real rendered BSL at `public/bsl.mp4` (+ `public/bsl-poster.jpg`). Script: [`../Meeting-Notes/Juan x Bryan -06-13/VSL-SCRIPT-onboarding-agent.md`](../Meeting-Notes/Juan%20x%20Bryan%20-06-13/VSL-SCRIPT-onboarding-agent.md)
- Encrypt `clients.provider_key` at rest before production.

## Not in v1 (next)

- Persisting onboarding conversations + extracting collected data
- Generating assets (ad copy, email, landing-page prompt, breakdown) into the dashboard
- Live GHL analytics in the dashboard
- Voice agent mode (current onboarding is chat)
- Fulfillment app (separate build, end of July)
