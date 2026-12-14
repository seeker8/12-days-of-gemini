# Plan de Implementación: La Correspondencia de Santa

Crearemos desde cero la aplicación web **"La Correspondencia de Santa"** en `c:\Users\chuyo\Documents\gemini\day4` usando **Next.js (App Router)**, **TypeScript** y **Tailwind CSS**, lista para desplegarse en **Google Cloud Run**.

---

## 1. Estructura y Configuración Base del Proyecto

- Inicializar `package.json`, `tsconfig.json`, configuración de Tailwind CSS y ESLint para Next.js App Router.
- Configurar `next.config.ts` con `output: 'standalone'` para generar el servidor autocontenido requerido por Cloud Run.
- Configurar `.gitignore` estándar de Next.js (incluyendo `.env*`, `.next/`, `node_modules/`, etc.).

---

## 2. Lógica de Santa y Almacén en Memoria (`src/lib/santa.ts`)

- Definir los tipos TypeScript compartidos (`CartaInput`, `CartaItem`, `RespuestaSanta`).
- Implementar `generarRespuesta({ nombre, ciudad, carta })`:
  - Sin llamadas a IA todavía; diseñada con una firma limpia y asíncrona/síncrona fácil de sustituir por una llamada a un modelo de IA en el futuro.
  - Selecciona entre varias plantillas cálidas y festivas en español que incorporan el `nombre` y la `ciudad` del remitente, agradecen la carta y mencionan a los elfos, a Rodolfo o al trineo.
- Implementar un almacén en memoria en el servidor (anclado a `globalThis` para conservar datos entre recargas en desarrollo) que guarde las cartas recientes con su fecha y la respuesta generada.

---

## 3. API Backend (`src/app/api/carta/route.ts`)

- **`POST /api/carta`**:
  - Valida que `nombre`, `ciudad` y `carta` existan y no estén vacíos tras hacer `trim()`.
  - Valida que `carta` no exceda los **500 caracteres** (devolviendo HTTP `400` con mensaje claro en español si falla la validación).
  - Genera la respuesta con `generarRespuesta({ nombre, ciudad, carta })`, guarda el registro en la lista en memoria y devuelve HTTP `201` con la carta y la postal de respuesta.
- **`GET /api/carta`**:
  - Devuelve en JSON la lista de cartas recientes ordenadas de la más reciente a la más antigua.

---

## 4. Interfaz Principal y Estética Navideña

- **`src/app/layout.tsx` y `src/app/globals.css`**:
  - Tipografía cálida y legible (ej. fuentes de Google vía `next/font`), paleta navideña con buen contraste (crema/pergamino, rojo carmesí, verde pino y detalles dorados) y estilos responsivos para móvil y escritorio.
- **`src/app/page.tsx`** (diseño en dos paneles):
  - **Panel izquierdo (Formulario)**:
    - Campos: **"Tu nombre"**, **"Tu ciudad"** y **"Tu carta para Santa"** (con contador de caracteres hasta 500).
    - **Chips de sugerencias rápidas** que rellenan o completan el texto de la carta con un clic.
    - Botón **"Enviar carta al Polo Norte"** con estado deshabilitado durante el envío.
    - Mensajes de error claros si falta algún campo o se supera el límite.
  - **Panel derecho (Buzón postal navideño)**:
    - Dos pestañas: **"Postal de Santa"** y **"Cartas recientes"**.
    - Estado de carga al enviar: **"Los elfos están entregando tu carta..."**.
    - Vista de **"Postal de Santa"**: presenta la respuesta de Santa con formato de postal navideña (sello/matasellos del Polo Norte, ciudad de destino, saludo personalizado y firma de Santa).
    - Vista de **"Cartas recientes"**: muestra las cartas enviadas previamente cargadas desde `GET /api/carta`, con opción de refrescar o seleccionar una para ver su postal.

---

## 5. Configuración para Google Cloud Run

- **`Dockerfile`**:
  - Construcción multi-etapa (`deps`, `builder`, `runner`) usando Node.js Alpine.
  - Copia únicamente los artefactos `standalone`, `.next/static` y `public` (si aplica) con usuario no-root (`nextjs`).
  - Expone el puerto `8080` y configura `ENV PORT=8080` y `ENV HOSTNAME=0.0.0.0` ejecutando `node server.js`.
- **`.dockerignore` y `.gcloudignore`**:
  - Excluyen `node_modules`, `.next`, `.git` y cualquier archivo `.env*`.

---

## 6. Verificación

1. Ejecutar `npx tsc --noEmit` y `npm run build` para validar tipos, compilación y generación de `.next/standalone`.
2. Iniciar el servidor de producción (`node .next/standalone/server.js`) o de desarrollo y verificar `POST /api/carta` (validaciones y respuesta) y `GET /api/carta`.
3. Revisar que la interfaz funcione correctamente tanto en escritorio como en vista móvil.
