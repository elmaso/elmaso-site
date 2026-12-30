---
title: 'Case Study: Arquitectura de NomadVault'
description: 'Cómo diseñamos NomadVault sobre React + Vite en Cloudflare Workers, Turso (LibSQL) y Google OAuth para operar en el edge con baja latencia y mínima fricción operativa.'
pubDate: 'Dec 29 2026'
heroImage: '../../../assets/blog-placeholder-1.jpg'
lang: 'es'
---

**NomadVault** nació con una premisa clara: ofrecer una bóveda web rápida, segura y accesible desde cualquier lugar del mundo sin cargar con el peso operativo ni el costo fijo de mantener servidores tradicionales.

Para lograrlo, consolidamos toda la aplicación sobre un stack **edge-first** compuesto por **React + Vite**, **Cloudflare Workers**, **Turso (LibSQL)** y **Google OAuth 2.0**.

---

## Visión general de la arquitectura

En lugar de separar frontend, backend y proxy reverso en múltiples proveedores, NomadVault sirve tanto los assets estáticos como la API desde el mismo origen en Cloudflare Workers. Esto elimina configuraciones complejas de CORS, simplifica la gestión de cookies de sesión y reduce los saltos de red.

```text
+-------------------------------------------------------------------+
|                        Cliente (Navegador)                        |
|                       SPA: React + Vite                           |
+---------------------------------+---------------------------------+
                                  | HTTPS (mismo origen)
                                  v
+-------------------------------------------------------------------+
|                       Cloudflare Workers                          |
|  +-----------------------------+  +----------------------------+  |
|  |   Static Assets (Vite)      |  |    API & Auth (/api/*)     |  |
|  |   HTML / JS / CSS           |  |  Middleware + Validación   |  |
|  +-----------------------------+  +-------------+--------------+  |
+-------------------------------------------------|-----------------+
                                                  |
                  +-------------------------------+-------------------------------+
                  | HTTPS (OAuth 2.0)                                             | HTTPS (LibSQL Web)
                  v                                                               v
+------------------------------------+                       +------------------------------------+
|           Google OAuth             |                       |           Turso (LibSQL)           |
|  Authorization Code + PKCE / OIDC  |                       |   SQLite distribuido en el edge    |
+------------------------------------+                       +------------------------------------+
```

---

## Desglose del stack

### 1. Frontend: React + Vite

La interfaz está construida como una Single Page Application (SPA) con **React** empaquetada mediante **Vite**:

- **Desarrollo ágil y build compacto**: Vite genera bundles optimizados con *code-splitting* y hashes inmutables en los assets, ideales para caché agresivo en el CDN de Cloudflare.
- **Mismo origen con la API**: Las llamadas desde React apuntan directamente a rutas relativas (`/api/...`), lo que permite enviar automáticamente cookies `HttpOnly` sin exponer tokens en `localStorage` ni abrir políticas CORS permisivas.
- **Fallback de SPA controlado**: Las rutas de navegación del cliente resuelven a `index.html`, mientras que el prefijo `/api/*` se enruta exclusivamente al handler del Worker.

### 2. Edge Compute & API: Cloudflare Workers

**Cloudflare Workers** actúa como la única capa de cómputo y enrutamiento:

- **Ejecución sobre V8 isolates**: Sin cold starts tradicionales y con respuesta directa desde el nodo más cercano al usuario.
- **Unificación de despliegue**: El build de Vite y la lógica de backend se publican como una sola unidad atómica con Wrangler, evitando desincronizaciones entre la versión de la UI y el contrato de la API.
- **Secretos aislados**: Las credenciales sensibles (`TURSO_AUTH_TOKEN`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`) viven únicamente como secretos encriptados del Worker y nunca llegan al bundle del navegador.

### 3. Capa de datos: Turso (LibSQL)

Elegimos **Turso (LibSQL)** porque encaja de forma natural en runtimes sin sockets TCP persistentes como Cloudflare Workers:

- **Conectividad sobre HTTP**: Mediante `@libsql/client/web`, el Worker consulta la base de datos usando `fetch` estándar, evitando el problema clásico de *connection pooling* que aparece al conectar runtimes serverless contra bases de datos tradicionales.
- **SQLite distribuido y predecible**: Permite modelar entidades relacionales limpias (usuarios, sesiones y registros de la bóveda) con consultas parametrizadas, índices claros y migraciones versionadas en SQL.
- **Lecturas rápidas en el edge**: Las réplicas cercanas a los nodos de Cloudflare mantienen tiempos de respuesta bajos incluso para usuarios distribuidos geográficamente.

Un esquema base representativo del dominio sigue una estructura directa:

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

### 4. Autenticación: Google OAuth 2.0

Para delegar la gestión de contraseñas y reducir superficie de ataque, NomadVault utiliza **Google OAuth 2.0** con flujo **Authorization Code + PKCE** ejecutado desde el Worker:

1. **Inicio de sesión (`/api/auth/google`)**: El Worker genera `state` y un par PKCE (`code_verifier` / `code_challenge`), almacena el estado temporal en una cookie efímera `HttpOnly` y redirige al usuario a la pantalla de consentimiento de Google.
2. **Callback (`/api/auth/google/callback`)**: El Worker valida el `state` contra la cookie temporal para prevenir CSRF e intercambia el `code` directamente con Google utilizando `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `code_verifier`.
3. **Provisionamiento en Turso**: Con la identidad verificada (`sub`, `email`, `name`), el Worker ejecuta un *upsert* del usuario en Turso y crea un registro en `sessions`.
4. **Cookie de sesión endurecida**: La respuesta establece una cookie de sesión con `HttpOnly`, `Secure`, `SameSite=Lax` y `Path=/`, y redirige al usuario autenticado a la SPA de React.

En cada petición posterior a `/api/*`, un middleware del Worker verifica la cookie de sesión contra Turso, rechaza solicitudes expiradas o inválidas con `401 Unauthorized` y restringe todas las consultas de `vault_items` al `user_id` autenticado.

---

## Decisiones clave y trade-offs

| Decisión | Beneficio principal | Trade-off asumido |
| :--- | :--- | :--- |
| **SPA + API en un solo Cloudflare Worker** | Mismo origen, cookies seguras sin fricción de CORS y despliegues atómicos. | El código backend debe respetar las APIs Web estándar del runtime de Workers (sin dependencias nativas de Node.js). |
| **Turso (LibSQL) vía cliente web** | Cero gestión de pools TCP y baja latencia desde el edge. | Consistencia eventual en réplicas de lectura si se habilitan múltiples regiones; requiere contemplar lecturas consistentes tras escrituras críticas. |
| **Google OAuth 2.0 + sesiones en BD** | Sin almacenamiento de contraseñas y revocación inmediata de sesiones en servidor. | Dependencia del proveedor de identidad externo y una consulta rápida de validación de sesión en cada request autenticado. |

---

## Operación y despliegue

El flujo de despliegue se mantiene mínimo y reproducible:

1. **Compilación del frontend**: `vite build` genera los artefactos estáticos listos para el edge.
2. **Configuración de secretos**: Se inyectan en Cloudflare Workers las variables `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `SESSION_SECRET`.
3. **Publicación**: Wrangler despliega el Worker junto con los assets estáticos, dejando operativa la aplicación globalmente en segundos.

---

## Conclusión

La combinación de **React + Vite**, **Cloudflare Workers**, **Turso (LibSQL)** y **Google OAuth** le da a NomadVault un equilibrio sólido entre velocidad de desarrollo, postura de seguridad y costo operativo. Mantener el núcleo de negocio determinístico en el edge, delegar la identidad a OAuth 2.0 y persistir datos sobre LibSQL HTTP permite escalar sin introducir infraestructura innecesaria.
