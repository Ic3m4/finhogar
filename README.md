# FinHogar

App de finanzas compartidas del hogar. Next.js 15 (App Router) + Supabase + Tailwind v4 + shadcn/ui.

Reemplaza el Excel `Cuotas_a_pagar.xlsx`: gastos mensuales, servicios, tarjetas, préstamos,
ahorros, objetivos, refacciones de la casa, calendario financiero y reportes — todo
sincronizado en tiempo real entre los dos miembros del hogar.

---

## 1. Requisitos

- Node.js 20 o superior
- Una cuenta de [Supabase](https://supabase.com) (gratis)
- Una cuenta de [Netlify](https://netlify.com) (gratis) para el deploy final
- Opcional: una cuenta de Google Cloud para el login con Google

---

## 2. Crear el proyecto en Supabase

1. Entrá a [supabase.com/dashboard](https://supabase.com/dashboard) y creá un **New project**.
   Elegí una contraseña de base de datos y guardala.
2. Cuando el proyecto termine de aprovisionarse, andá a **Project Settings > API**. Ahí vas a
   encontrar:
   - **Project URL** → esto es `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → esto es `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2.1 Correr la migración SQL

1. En el dashboard de Supabase, andá a **SQL Editor**.
2. Abrí el archivo `supabase/migrations/0001_init.sql` de este proyecto, copiá todo el
   contenido, pegalo en el SQL Editor y ejecutalo (**Run**).
   - Esto crea todas las tablas (`households`, `expenses`, `services`, `cards`, `loans`,
     `savings_goals`, `home_projects`, etc.), los índices, las políticas de **Row Level
     Security** (cada quien solo ve los datos de su propio hogar) y habilita **Realtime**
     sobre las tablas principales.
3. Verificá en **Table Editor** que las tablas se hayan creado correctamente.

### 2.2 (Opcional) Cargar datos de ejemplo reales del Excel

El archivo `supabase/seed.sql` incluye los datos reales que detecté en tu Excel (servicios de
Aysa, Metrogas, Edesur, etc., el préstamo de la casa, y las refacciones ya cargadas). Para
usarlo:

1. Primero registrate en la app (los dos, vos y tu pareja) para que existan como usuarios en
   Supabase Auth — ver sección 4.
2. Editá `supabase/seed.sql` y reemplazá los dos emails de ejemplo
   (`persona1@ejemplo.com`, `persona2@ejemplo.com`) por los reales que usaron para
   registrarse.
3. Pegá el contenido en el SQL Editor de Supabase y ejecutalo.

Si preferís arrancar desde cero, no hace falta correr el seed: la app te va a pedir crear tu
hogar la primera vez que entrás (`/onboarding/hogar`).

### 2.3 Confirmación de email (para probar rápido)

Por defecto Supabase exige confirmar el email antes de dar una sesión activa al registrarse.
Para desarrollo, es más cómodo desactivarlo en **Authentication > Providers > Email >
"Confirm email"** (apagalo). En producción, lo ideal es dejarlo activado y configurar un
proveedor de email real en **Authentication > Settings > SMTP Settings**.

---

## 3. Variables de entorno

1. Copiá `.env.example` a `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Completá los dos valores con los que copiaste del paso 2:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
   ```

---

## 4. Login con Google (OAuth)

La app ya tiene el botón "Continuar con Google" y la ruta `/auth/callback` implementados.
Falta conectar las credenciales:

### 4.1 Crear credenciales en Google Cloud Console

1. Andá a [console.cloud.google.com](https://console.cloud.google.com/) y creá un proyecto
   (o usá uno existente).
2. **APIs & Services > OAuth consent screen**: configurá el tipo "External", completá el
   nombre de la app y los emails de contacto. No hace falta enviarlo a verificación para uso
   personal (podés agregar tu email y el de tu pareja como "test users").
3. **APIs & Services > Credentials > Create Credentials > OAuth client ID**:
   - Application type: **Web application**
   - Authorized redirect URIs: agregá la URL de callback que te da Supabase (tiene esta
     forma):
     ```
     https://TU-PROYECTO.supabase.co/auth/v1/callback
     ```
4. Guardá el **Client ID** y el **Client Secret** que te genera Google.

### 4.2 Conectar Google en Supabase

1. En el dashboard de Supabase: **Authentication > Providers > Google**.
2. Activalo y pegá el **Client ID** y **Client Secret** del paso anterior.
3. Guardá los cambios. Supabase ya te muestra ahí mismo la **Callback URL** exacta que tenés
   que haber cargado en Google Cloud (debe coincidir con la del paso 4.1).

### 4.3 Redirect URLs permitidas en Supabase

En **Authentication > URL Configuration**:
- **Site URL**: la URL final de tu app en Netlify, por ejemplo
  `https://finhogar-tuapp.netlify.app`
- **Redirect URLs**: agregá también `https://finhogar-tuapp.netlify.app/auth/callback` y,
  para probar en local, `http://localhost:3000/auth/callback`

Con esto, el botón "Continuar con Google" tanto en `/login` como en `/onboarding` va a
funcionar en local y en producción.

---

## 5. Correr en local

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000). La primera vez te va a pedir crear una
cuenta (o entrar con Google) y después crear tu hogar.

---

## 6. Deploy en Netlify

Este proyecto ya incluye `netlify.toml` con el plugin oficial de Next.js configurado.

### Opción A — conectando el repositorio de Git (recomendado)

1. Subí este proyecto a un repo de GitHub/GitLab/Bitbucket.
2. En Netlify: **Add new site > Import an existing project**, elegí el repo.
3. Netlify va a detectar automáticamente `netlify.toml` (build command `npm run build`,
   publish `.next`, plugin `@netlify/plugin-nextjs`).
4. Antes de dar deploy, cargá las variables de entorno en **Site settings > Environment
   variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy. Cuando termine, copiá la URL final y volvé a la sección 4.3 para dejar cargadas
   las Redirect URLs correctas en Supabase (si todavía no lo hiciste).

### Opción B — Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init
netlify env:set NEXT_PUBLIC_SUPABASE_URL "https://tu-proyecto.supabase.co"
netlify env:set NEXT_PUBLIC_SUPABASE_ANON_KEY "tu-anon-key"
netlify deploy --prod
```

> **Nota:** al ser una app con Server Actions y rutas dinámicas (no un sitio estático), no se
> puede "arrastrar y soltar" una carpeta en Netlify — necesita el plugin de Next.js corriendo
> el build, por eso se recomienda la Opción A o B en vez del deploy manual de archivos.

---

## 7. Estructura del proyecto

```
app/
  (auth)/login, (auth)/onboarding, (auth)/onboarding/hogar   → autenticación y alta de hogar
  (app)/dashboard, gastos, servicios, tarjetas, prestamos,
        ahorros, objetivos, refacciones, calendario,
        reportes, configuracion                              → módulos de la app
  api/fx-rate                                                 → cotización del dólar (cacheada)
  auth/callback                                                → callback de OAuth (Google)
components/
  ui/            → componentes base (botón, card, dialog, etc.)
  layout/        → sidebar, topbar, navegación móvil
  <módulo>/      → formularios y piezas específicas de cada módulo
lib/
  actions/       → Server Actions (mutaciones) por dominio
  validations/   → esquemas Zod
  supabase/      → clientes de Supabase (browser, server, middleware)
  data/          → helpers de lectura de datos del lado servidor
supabase/
  migrations/0001_init.sql   → esquema completo con RLS y Realtime
  seed.sql                    → datos de ejemplo reales del Excel original
```

## 8. Reparto de gastos

Elegiste reparto **fijo por categoría**: cada categoría (Casa, Auto, Tarjetas, Extras...)
tiene configurado en **Configuración > Categorías** quién la paga — 100% una persona, o
dividida en un porcentaje entre los dos. Se define una vez por categoría y todos los gastos
nuevos de esa categoría heredan la regla automáticamente.

## 9. Qué falta para producción (no bloqueante para usar la app)

- Subida real de comprobantes/fotos a Supabase Storage (por ahora la tabla `attachments`
  existe en el esquema pero la UI de carga de archivos no está conectada).
- Notificaciones push/email de vencimientos.
- Invitar a la pareja por email a un hogar existente (hoy el segundo miembro se agrega
  manualmente insertando una fila en `household_members` desde el SQL Editor, o se puede
  extender `onboarding/hogar` para aceptar un código de invitación).
