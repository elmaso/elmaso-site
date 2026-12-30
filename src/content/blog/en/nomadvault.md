---
title: 'Case Study: NomadVault Architecture'
description: 'How we designed NomadVault on React + Vite in Cloudflare Workers, Turso (LibSQL), and Google OAuth to run at the edge with low latency and minimal operational friction.'
pubDate: 'Dec 29 2026'
heroImage: '../../../assets/blog-placeholder-1.jpg'
lang: 'en'
---

**NomadVault** started with a clear premise: deliver a fast, secure web vault accessible from anywhere in the world without carrying the operational burden or fixed overhead of maintaining traditional servers.

To achieve that, we consolidated the entire application on an **edge-first** stack made up of **React + Vite**, **Cloudflare Workers**, **Turso (LibSQL)**, and **Google OAuth 2.0**.

---

## Architecture overview

Instead of splitting frontend, backend, and reverse proxy across multiple providers, NomadVault serves both static assets and the API from the same origin on Cloudflare Workers. This eliminates complex CORS configuration, simplifies session cookie management, and reduces network hops.

```text
+-------------------------------------------------------------------+
|                        Client (Browser)                           |
|                       SPA: React + Vite                           |
+---------------------------------+---------------------------------+
                                  | HTTPS (same origin)
                                  v
+-------------------------------------------------------------------+
|                       Cloudflare Workers                          |
|  +-----------------------------+  +----------------------------+  |
|  |   Static Assets (Vite)      |  |    API & Auth (/api/*)     |  |
|  |   HTML / JS / CSS           |  |  Middleware + Validation   |  |
|  +-----------------------------+  +-------------+--------------+  |
+-------------------------------------------------|-----------------+
                                                  |
                  +-------------------------------+-------------------------------+
                  | HTTPS (OAuth 2.0)                                             | HTTPS (LibSQL Web)
                  v                                                               v
+------------------------------------+                       +------------------------------------+
|           Google OAuth             |                       |           Turso (LibSQL)           |
|  Authorization Code + PKCE / OIDC  |                       |   Distributed SQLite at the edge   |
+------------------------------------+                       +------------------------------------+
```

---

## Stack breakdown

### 1. Frontend: React + Vite

The interface is built as a Single Page Application (SPA) with **React** bundled by **Vite**:

- **Fast development and compact builds**: Vite generates optimized bundles with *code-splitting* and immutable asset hashes, ideal for aggressive caching on Cloudflare's CDN.
- **Same origin with the API**: Calls from React target relative routes (`/api/...`), allowing `HttpOnly` cookies to be sent automatically without exposing tokens in `localStorage` or opening permissive CORS policies.
- **Controlled SPA fallback**: Client-side navigation routes resolve to `index.html`, while the `/api/*` prefix is routed exclusively to the Worker handler.

### 2. Edge Compute & API: Cloudflare Workers

**Cloudflare Workers** acts as the single compute and routing layer:

- **V8 isolate execution**: No traditional cold starts, serving responses directly from the edge node closest to the user.
- **Unified deployment**: Both the Vite build and backend logic ship as a single atomic unit with Wrangler, preventing version drift between the UI and API contract.
- **Isolated secrets**: Sensitive credentials (`TURSO_AUTH_TOKEN`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`) live strictly as encrypted Worker secrets and never reach the browser bundle.

### 3. Data Layer: Turso (LibSQL)

We chose **Turso (LibSQL)** because it fits naturally into runtimes without persistent TCP sockets like Cloudflare Workers:

- **HTTP connectivity**: Using `@libsql/client/web`, the Worker queries the database over standard `fetch`, avoiding the classic *connection pooling* bottleneck when connecting serverless runtimes to traditional databases.
- **Predictable distributed SQLite**: Supports clean relational modeling (users, sessions, and vault items) with parameterized queries, clear indexes, and versioned SQL migrations.
- **Fast edge reads**: Replicas close to Cloudflare nodes keep response times low even for geographically distributed users.

A representative base schema for the domain stays direct and clear:

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  google_sub TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

CREATE TABLE vault_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  payload TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
```

### 4. Authentication: Google OAuth 2.0

To delegate password management and reduce attack surface, NomadVault uses **Google OAuth 2.0** with the **Authorization Code + PKCE** flow executed inside the Worker:

1. **Sign-in (`/api/auth/google`)**: The Worker generates `state` and a PKCE pair (`code_verifier` / `code_challenge`), stores the temporary state in an ephemeral `HttpOnly` cookie, and redirects the user to Google's consent screen.
2. **Callback (`/api/auth/google/callback`)**: The Worker validates `state` against the temporary cookie to prevent CSRF and exchanges the `code` directly with Google using `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `code_verifier`.
3. **Provisioning in Turso**: Once identity (`sub`, `email`, `name`) is verified, the Worker upserts the user in Turso and creates a record in `sessions`.
4. **Hardened session cookie**: The response sets a session cookie with `HttpOnly`, `Secure`, `SameSite=Lax`, and `Path=/`, then redirects the authenticated user back to the React SPA.

On every subsequent request to `/api/*`, a Worker middleware verifies the session cookie against Turso, rejects expired or invalid requests with `401 Unauthorized`, and scopes all `vault_items` queries to the authenticated `user_id`.

---

## Key decisions and trade-offs

| Decision | Primary benefit | Accepted trade-off |
| :--- | :--- | :--- |
| **SPA + API in a single Cloudflare Worker** | Same origin, secure cookies without CORS friction, and atomic deployments. | Backend code must adhere to standard Web APIs in the Workers runtime (no native Node.js dependencies). |
| **Turso (LibSQL) via web client** | Zero TCP pool management and low latency from the edge. | Eventual consistency across read replicas if multi-region is enabled; critical writes require consistency-aware reads. |
| **Google OAuth 2.0 + DB-backed sessions** | No password storage and instant server-side session revocation. | Reliance on an external identity provider plus a fast session validation query on each authenticated request. |

---

## Operations and deployment

The deployment flow stays minimal and reproducible:

1. **Frontend build**: `vite build` generates static artifacts ready for the edge.
2. **Secret configuration**: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `SESSION_SECRET` are injected into Cloudflare Workers.
3. **Publish**: Wrangler deploys the Worker together with the static assets, making the app globally live in seconds.

---

## Conclusion

Combining **React + Vite**, **Cloudflare Workers**, **Turso (LibSQL)**, and **Google OAuth** gives NomadVault a solid balance of development velocity, security posture, and operational cost. Keeping the deterministic business core at the edge, delegating identity to OAuth 2.0, and persisting data over LibSQL HTTP makes it possible to scale without introducing unnecessary infrastructure.
