# Clinic OS — AI Patient Communication Platform

Premium AI patient-communication and appointment-automation platform for dental/medical clinics (GCC → Saudi Arabia first). WhatsApp-first, with AI receptionist, lead qualification, booking assistance, human handoff, and analytics.

Current implementation covers **Phases A–J** per `STEP 13` (foundation → marketing → clinic workspace → knowledge/services → AI engine → Evolution API WhatsApp integration → full WhatsApp lifecycle → analytics + hardening). The AI engine in Phase J-AI integrates Google **Gemini 2.5 Flash** as the LLM while preserving the deterministic template fallback.

## Stack

- Next.js 16 App Router · TypeScript strict · Tailwind CSS v4 · Lucide Icons
- File-backed `.data/workspace.json` repository (single swap point for future PostgreSQL)
- Evolution API for WhatsApp transport
- AI Receptionist engine (Google Generative Language API · `gemini-2.5-flash`; deterministic template fallback when unconfigured)

Design tokens in `src/app/globals.css` mirror `STEP 02 §25` exactly (`#081522`, `#F7F8F6`, `#FFFFFF`, `#0B1720`, `#66727C`, `#E5E8EA`, `#18A978`, `#25D366`).

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

Demo accounts are listed on `/login`. Set `AUTH_SECRET` in `.env` for non-dev sessions.

## Routes

Marketing: `/` · `/product` · `/how-it-works` · `/features` · `/demo` · `/pricing` · `/contact` · `/security` · `/privacy` · `/terms`

Workspace (authenticated): `/login` · `/app` (Overview) · `/app/inbox` · `/app/leads` · `/app/bookings` · `/app/services` · `/app/departments` · `/app/knowledge` · `/app/faqs` · `/app/analytics` · `/app/settings` · `/app/ai` (AI Receptionist Playground — Owner/Admin only)

API: `POST /api/contact` · `POST /api/auth/login` · `POST /api/auth/logout` · `POST /api/ai/respond` · `POST /api/webhooks/evolution` · `GET/POST /api/integrations/whatsapp` · `PATCH /api/integrations/whatsapp/[id]` (AI toggle) · `POST /api/integrations/whatsapp/[id]/{connect,disconnect,restart,refresh}` · `POST /api/integrations/whatsapp/[id]/connect` (QR) · CRUD under `/api/services|knowledge|faqs|departments`

## Environment Variables (server-only — never NEXT_PUBLIC_)

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Required in production — session signing secret (≥16 chars)
AUTH_SECRET=

# WhatsApp provider selection
WHATSAPP_PROVIDER=evolution   # `evolution` | `unconfigured` (default)
EVOLUTION_API_URL=             # e.g. https://evolution.example.com
EVOLUTION_API_KEY=             # Evolution `apikey` header value
EVOLUTION_WEBHOOK_SECRET=      # webhook token expected in `token`/`x-webhook-token`/`Authorization: Bearer` header

# AI provider selection. Values: unconfigured | gemini
# `unconfigured` uses the deterministic template provider (safe default).
# `gemini` uses Google Generative Language API (server-only).
AI_PROVIDER=unconfigured
GEMINI_API_KEY=
# Optional overrides (defaults shown)
GEMINI_MODEL=gemini-2.5-flash
GEMINI_BASE_URL=https://generativelanguage.googleapis.com
```

All WhatsApp secrets are read via `src/server/env.ts` `getWhatsAppConfig()` and used only in `server/` code. `EvolutionApiClient` is the sole place that attaches `apikey`; `client.ts` never logs keys or full auth headers and returns only sanitized `errorMessage` strings.

### AI provider (Phase J-AI)

The AI Receptionist uses the existing `AIProvider` contract (`generate(request) → AIProviderResult`). Two implementations are available:

- `UnconfiguredAIProvider` — deterministic templates grounded in the active knowledge/services/FAQs. Default fallback when `GEMINI_API_KEY` is missing or `AI_PROVIDER=unconfigured`.
- `GeminiProvider` — calls Google **Gemini 2.5 Flash** (`gemini-2.5-flash`) via the public Generative Language API using the global `fetch` (no SDK dependency). Server-only. 12-second timeout. The model is given only the system prompt, retrieved clinic data, the last 10 messages, and the current user message — no internal database structures or tools.

Configuration (server-only):

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `AI_PROVIDER` | no | `unconfigured` | Set to `gemini` to enable the LLM. |
| `GEMINI_API_KEY` | when `AI_PROVIDER=gemini` | — | Server-only API key. Never `NEXT_PUBLIC_*`. |
| `GEMINI_MODEL` | no | `gemini-2.5-flash` | Override only if you intentionally select a different Gemini model. |
| `GEMINI_BASE_URL` | no | `https://generativelanguage.googleapis.com` | Override for VPC/SCP endpoints. |

Failure handling: if Gemini is unavailable, times out, or returns empty text, the orchestrator logs `ai_provider_failed` and falls back to the deterministic template path — never fabricating a success response. The existing claim-extraction validator continues to gate unsupported price/availability/booking claims.

Security: the API key is sent only in the `x-goog-api-key` request header (server-side). It is never logged, never returned in any API response, and never appears in the client bundle. Source-of-truth for any AI config is the server-only `src/server/env.ts` `getAIConfig()` helper.

### Evolution API setup

1. Deploy an Evolution API instance and create **one instance per clinic organization** (e.g. `riyadh-dental-01`, `jeddah-medical-01`). The demo store already seeds this mapping:
   - `riyadh-dental-01` → `org_riyadh` (Riyadh Dental Studio)
   - `jeddah-medical-01` → `org_jeddah` (Jeddah Medical Center)
   Instance → organization resolution is explicit in `server/data/repository.ts` `instancesRepository.getByName`; a webhook payload field such as `organizationId` is **never** trusted.
2. Set the three Evolution env vars above and restart the app. If `WHATSAPP_PROVIDER=evolution` but URL/key are missing, the app falls back to `UnconfiguredWhatsAppProvider` and logs a single warning — it never pretends a message was sent.
3. Configure the Evolution webhook to:
   - **URL:** `https://YOUR_APP_HOST/api/webhooks/evolution`
   - **Secret/token:** the value of `EVOLUTION_WEBHOOK_SECRET` (Evolution forwards it as `token` / `x-webhook-token` / `Authorization`)
   - **Required events:**
     - `MESSAGES_UPSERT` (also accepted as `messages.upsert`) — inbound customer messages
     - `MESSAGES_UPDATE` — delivery/read receipts
     - `SEND_MESSAGE` — outbound send confirmations
     - `CONNECTION_UPDATE` — instance `open`/`connecting`/`close` → mapped to `connected`/`connecting`/`disconnected`

The webhook is public (no session cookie) and relies solely on token verification via `server/whatsapp/webhook-security.ts` (timing-safe compare). When no secret is configured (demo/local mode) the route still enforces payload size limits, safe JSON parsing, and event classification before any processing.

Version-specific Evolution payload shapes are isolated in `server/whatsapp/normalize.ts` and `server/whatsapp/client.ts`.

### WhatsApp pipeline

```
Evolution API
 → POST /api/webhooks/evolution
 → verify webhook (secret) → 401 on failure
 → classify event → 200 {ignored:true} for unsupported/group/self-message
 → resolve instance → organization (payload orgId ignored)
 → idempotency (org + externalMessageId unique on Message; duplicate → 200 {duplicate:true}, no second AI call/send)
 → contact upsert (unique org+phone) → conversation upsert (open, aiEnabled)
 → persist inbound Message (received)
 → skip AI if aiEnabled=false or status≠open → 200 {aiSkipped:true}
 → otherwise Phase E orchestrator with bounded history (20), prompt construction, provider generate, validation, handoff evaluation
 → persist outbound Message (processing)
 → Evolution sendText → update to sent (with providerMessageId) or failed (+ sanitized providerError)
 → if handoff required → conversation status pending_handoff + reason/priority
 → 200 {ok:true, conversationId, inboundMessageId, outboundMessageId, sent, handoff}
```

Delivery events (`MESSAGES_UPDATE`/`SEND_MESSAGE`) update `Message.status` to `delivered`/`read`/`failed`; connection events update `WhatsAppInstance.status` surfaced in **Settings → Integrations**.

### Instance lifecycle (Phase G)

Settings → Integrations now exposes full lifecycle per instance (all org-scoped, `integrations.manage` for mutations, `integrations.view` for refresh):

- **Create** — `POST /api/integrations/whatsapp {instanceName}` (validated `^[a-z0-9][a-z0-9\-_]{2,30}$`, 409 on duplicate, creates locally then attempts `POST /instance/create` on Evolution if configured)
- **Connect / QR** — `POST /api/integrations/whatsapp/[id]/connect` sets status `connecting`, calls `GET /instance/connect/{name}` (fallback `/instance/qrcode/{name}`), returns `{qrcode: base64|null}` shown in a modal (fetched server-side, never exposes `apikey`; QR disappears after `CONNECTION_UPDATE open` → `connected`)
- **Disconnect** — `POST /api/integrations/whatsapp/[id]/disconnect` → `DELETE /instance/logout/{name}` then locally `disconnected`
- **Restart** — `POST /api/integrations/whatsapp/[id]/restart` → `PUT /instance/restart/{name}` then `connecting`
- **Refresh** — `POST /api/integrations/whatsapp/[id]/refresh` → `GET /instance/connectionState/{name}` → `connected|connecting|disconnected|unknown` mapped from `open|connecting|close`, updates `lastSyncAt`

`WhatsAppInstance` now stores `lastSyncAt` and `errorState` (cleared on successful transitions) alongside `status` (`connected|connecting|disconnected|unknown|error`).

### Repository / store

`src/server/data/repository.ts` is the sole persistence boundary. Current trade-off (documented): **demo/single-node filesystem store** `.data/workspace.json` with read-on-access + atomic `tmp`+`rename` writes and `SEED_VERSION` reseeding. The accessor signatures (`servicesRepository`, `knowledgeRepository`, `contactsRepository`, `conversationsRepository`, `messagesRepository`, `instancesRepository`, etc.) are the single swap point for a future PostgreSQL migration — no direct `fs` access is scattered elsewhere.

Do not treat `.data/workspace.json` as production multi-node storage.

### Testing with a real WhatsApp instance

- With a real Evolution instance connected and the webhook pointing at your app, send a WhatsApp message to the mapped number — it appears as an inbound `Message` and triggers the AI flow described above.
- Without a live instance (default `WHATSAPP_PROVIDER=unconfigured` or unreachable `EVOLUTION_API_URL`), the app remains fully functional: inbound webhooks for unconfigured provider still validate shape and return `sent:false` with `providerError: "WhatsApp is not configured."` / `"Evolution API is unreachable."` without crashing — this is the expected **simulated/unconfigured behavior**, not a successful WhatsApp delivery.
- Tenant isolation, duplicate suppression, AI-disabled, handoff, delivery and connection updates can all be verified via controlled webhook payloads to `/api/webhooks/evolution` using the `token` header when a secret is set (see verification section).

### Security notes

- `organizationId`, `role`, `permission` are never trusted from the client; they are derived from the verified `auth` session (`getSession()` + `instancesRepository.getByName`).
- All Phase-D/F data access is org-scoped (`list(orgId)`, `get(orgId,id)`, `updateStatusByExternalId(orgId,externalId,…)`).
- Secrets (`AUTH_SECRET`, `EVOLUTION_API_KEY`, `EVOLUTION_WEBHOOK_SECRET`) are server-only, never exposed via `NEXT_PUBLIC_`, logs, or API responses; Evolution errors are sanitized to status-only messages.
