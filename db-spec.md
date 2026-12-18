# db-spec.md — Firestore Persistence Specification

## 1. Overview

This document specifies the Cloud Firestore persistence layer for **La Correspondencia de Santa**, using `@google-cloud/firestore` with Application Default Credentials (ADC) — without API keys or JSON credential files.

---

## 2. Client Configuration (`src/lib/firestore.ts`)

- **SDK:** `@google-cloud/firestore` (`^9.4.1`)
- **Authentication:** Application Default Credentials (ADC) via `new Firestore({ projectId, databaseId })`
- **Project ID:** `process.env.GOOGLE_CLOUD_PROJECT` (defaults to `undefined` so ADC resolves the project automatically)
- **Database ID:** `"santas-mailbox"` (`FIRESTORE_DATABASE_ID`)
- **Singleton:** Lazily initialized via `getFirestoreClient()`

---

## 3. Data Model

### Collection: `letters` (`LETTERS_COLLECTION = "letters"`)

Each document in `letters` represents a submitted letter and Santa's generated reply:

| Field | Type | Description |
| :--- | :--- | :--- |
| `nombre` | `string` | Sender's name |
| `ciudad` | `string` | Sender's city |
| `carta` | `string` | Sender's letter text (max 500 chars) |
| `respuesta` | `RespuestaSanta` (`map`) | Structured Santa postcard reply (`saludo`, `cuerpo`, `despedida`, `firma`, `sello`, `fecha`) |
| `createdAt` | `Timestamp` | Server-generated timestamp via `FieldValue.serverTimestamp()` |

---

## 4. API Behavior

### Write Path — `POST /api/carta` (`src/app/api/carta/route.ts`)
- Generates `respuesta` via Gemini (`gemini-3.8-flash` on Vertex AI, or fallback template).
- Writes `{ nombre, ciudad, carta, respuesta, createdAt: FieldValue.serverTimestamp() }` to the `letters` collection (`santas-mailbox` database), using the resulting `docRef.id` as the returned `carta.id`.
- **Resilience:** If the Firestore write fails, the error is logged with `console.error(...)`, `carta.id` falls back to `crypto.randomUUID()`, and the HTTP `201` response is still returned with `respuesta` and `carta` so the user always sees Santa's reply.

### Read Path — `GET /api/cartas` (`src/app/api/cartas/route.ts`)
- Uses `await connection()` from `next/server` for dynamic per-request execution (Next.js `cacheComponents: true` in `next.config.ts` disallows `export const dynamic = "force-dynamic"`).
- Queries `letters` ordered by `createdAt` descending (`orderBy("createdAt", "desc")`), limited to `20` documents (`.limit(20)`).
- Returns HTTP `200` with `{ cartas }`, projecting **only**:
  - `id` (`doc.id`)
  - `nombre`
  - `ciudad`
  - `respuesta`
  - `createdAt` (ISO 8601 string serialized from Firestore `Timestamp`, or `null` if unavailable)
- `carta` is intentionally omitted from this public listing endpoint.
- On query failure, logs the error with `console.error(...)` and returns HTTP `500` with `{ error: "No pudimos obtener las cartas recientes." }`.

---

## 5. Frontend Integration (`src/app/page.tsx`)

- On mount, the **Cartas recientes** tab fetches `GET /api/cartas` (`{ cache: "no-store" }`).
- Newly submitted letters are prepended to the in-memory list in the UI (capped at 20 items).
- The list container uses vertical scrolling (`max-h-[32rem] overflow-y-auto pr-2`).
- Displays `nombre`, `ciudad`, formatted `createdAt`, and a preview (`carta` when available in the current session, otherwise `respuesta.saludo`), with **"Ver postal de Santa"** opening the full postcard.
