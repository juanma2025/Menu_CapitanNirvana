# Capitán Nirvana Bar Restaurante (Pasto) · Web App

> **"Aliméntate con Rock and Roll"** · Gastrobar en Pasto, Nariño (Est. Junio 2006)  
> **Sede:** C.C. Galerías · Local 215 (2do Piso), Pasto  
> **WhatsApp:** `300 464 7851` · **Teléfono:** `(602) 723 86 12`  
> **Redes:** Instagram `@capitannirvanaoficial` · Facebook `@capitannirvanapasto`

Aplicación web modular construida con **React + TypeScript + Vite + Tailwind CSS v4 + Supabase (PostgreSQL + RLS)** bajo el sistema visual **Modo Dark Nocturno (`#050507`) × Apple Liquid Glass × Mural Rojo Neón (`#ff1f32`)**. Integra cuatro experiencias conectadas sin funciones POS ni carrito de compras:

1. **Landing Cinematográfica (`/`)**: portada sobria (`Gastrobar Capitán Nirvana`) con emblema oficial, Los 6 Imperdibles en bento Liquid Glass, Almuerzos & Tiquetera, sede y footer social.
2. **Carta Digital QR (`/carta`)**: acceso directo sin hero (< 1 s), 16 categorías y 196 referencias con precios exactos en COP en blanco puro (`#FFFFFF`), barra sticky con scroll-spy automático, filtros en Apple Bottom Sheet, vista dual (`Carta Rock` / `Tarjetas Glass`), detalle por plato y **Ruleta Rockera**.
3. **Sistema de Reservas (Drawer Global y `/reservas`)**: calendario mensual interactivo, franjas agrupadas con disponibilidad anonimizada en vivo, zonas, Pase VIP estilo Apple Wallet con envío a WhatsApp y ventana de gracia de **20 segundos** aplicada en servidor (Postgres) para reactivar reservas canceladas.
4. **Panel Administrador (`/admin`)**: protegido por un código único de verificación validado exclusivamente en Supabase (sin correo, sin OTP y sin secretos en el frontend), con carga diferida `React.lazy`, CRUD completo de productos/precios, categorías, disponibilidad (`Disponible / Agotado / Oculto`), editor de destacados/almuerzos, agenda de reservas por horario y respaldo JSON.

---

## 1. Stack Tecnológico

| Tecnología | Versión | Rol en el proyecto |
|---|---|---|
| **Vite** | `^8.4.0` | Bundler y servidor HMR |
| **React / React DOM** | `^19.3.1` | Librería de interfaz modular |
| **TypeScript** | `~7.0.2` | Tipado estricto (`verbatimModuleSyntax`, `erasableSyntaxOnly`) |
| **Tailwind CSS + `@tailwindcss/vite`** | `^4.3.5` | Sistema utilitario CSS v4 integrado a Vite |
| **Supabase (`@supabase/supabase-js`)** | Exacta en `package.json` | PostgreSQL administrado, RPCs `SECURITY DEFINER` y políticas **RLS** |
| **React Router DOM** | `^7.18.7` | Enrutamiento SPA (`/`, `/carta`, `/reservas`, `/admin`) |
| **Framer Motion** | `^15.0.2` | Microinteracciones, sheets y transiciones respetando `reducedMotion` |
| **Lucide React** | `^1.89.0` | Iconografía vectorial consistente (sin emojis como íconos UI) |
| **Oxlint** | `^1.94.0` | Linter rápido para React 19 y TypeScript |

---

## 2. Montaje Inicial desde Cero (Vite + Dependencias)

### Requisitos previos
- **Node.js** `>= 20.19` o `>= 22.x`
- **npm** `>= 10`
- Proyecto activo en **Supabase**

### Instalación local
```powershell
git clone <URL_DEL_REPOSITORIO>
cd Menu_CapitanNirvana
npm install
```

Crea tu archivo `.env.local` (ignorado por Git) a partir de `.env.example`:
```env
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_<tu-llave-publica>
```

Ejecuta en local:
```powershell
npm run dev
```

---

## 3. Arquitectura de Seguridad en Supabase y RLS

Ningún código de acceso, contraseña ni clave privada (`service_role`) existe en el frontend, en las variables `VITE_*` ni en este repositorio. Toda la autorización se aplica en **PostgreSQL con Row-Level Security (RLS)**:

- **Esquema privado (`private`) no expuesto al Data API (PostgREST):**
  - `private.admin_secrets`: guarda únicamente el hash **`bcrypt` (costo 12)** del código único de administrador mediante `pgcrypto`.
  - `private.admin_sessions`: almacena únicamente el hash **SHA-256** de los tokens temporales de sesión (TTL 12 h) con soporte de revocación al cerrar sesión.
  - `private.admin_login_attempts`: protección contra fuerza bruta (bloquea tras 5 intentos fallidos por cliente o 15 globales en 15 minutos).
  - `private.is_valid_admin_request()`: valida el header HTTP `x-admin-token` emitido por el servidor en cada operación protegida por RLS (evaluado en InitPlan con `(SELECT private.is_valid_admin_request())`).
- **Políticas RLS en todas las tablas públicas:**
  - `public.menu_categories` y `public.site_config`: lectura pública; `INSERT / UPDATE / DELETE` exclusivos para sesiones admin válidas.
  - `public.menu_items`: lectura pública solo de productos no ocultos (`status <> 'hidden'`); lectura total y escritura solo para admin.
  - `public.reservations`: **protección estricta de PII** — el acceso directo a la tabla está restringido exclusivamente al administrador vía RLS (ningún usuario anónimo puede listar nombres ni teléfonos de otros clientes).
- **RPCs acotados (`SET search_path = ''`):**
  - Autenticación admin sin correo: `admin_login`, `admin_verify_session`, `admin_logout` y `admin_change_code` (permite rotar el código único desde `/admin` verificando el código actual).
  - Reservas de clientes: `create_public_reservation`, `get_public_availability` (solo conteos agregados sin PII), `get_guest_reservations_v2`, `lookup_guest_reservation_by_code` (requiere código `CN-XXXX` + últimos 4 dígitos del celular), `guest_cancel_reservation_v2` y `guest_reactivate_reservation_v2` (valida en el reloj del servidor que no hayan pasado más de **20 segundos**).

---

## 4. Skills de Diseño UI/UX y Tipografía Autoalojada

- **`impeccable`** (`.agent/skills/impeccable/`):
  - Contraste nocturno AAA (`#FFFFFF` + `tabular-nums` en precios), superficies nativas estilizadas, simplificación visual (`distill`) y verificación responsive en `360px` y `1440px`.
  - Fuentes autoalojadas en `public/fonts/`: **Oswald (500–700)** para titulares/banderines y **Barlow (400–800)** para interfaz y lectura móvil.
- **`ui-ux-pro-max`** (`.agent/skills/ui-ux-pro-max/`):
  - Jerarquía responsive, estados hover sin desplazamiento de layout e iconografía SVG uniforme.
- **Liquid Glass a 60 fps:** `backdrop-filter: blur(26px)` con spotlight de cursor en escritorio y radio optimizado en `@media (max-width: 768px)` para desplazamiento fluido en teléfonos.

---

## 5. Arquitectura de Carpetas

```text
Menu_CapitanNirvana/
├── index.html                           # Documento base ES y metadatos dark
├── package.json                         # Scripts y dependencias
├── vite.config.ts                       # Vite + @tailwindcss/vite
├── vercel.json                          # Rewrites SPA + caché Edge para fuentes/imágenes
├── .env.example                         # Plantilla de variables públicas de Supabase
├── public/
│   ├── fonts/                           # Oswald y Barlow autoalojados (.woff2)
│   └── images/
│       └── logo-capitan-nirvana.jpg     # Logo oficial de Capitán Nirvana
└── src/
    ├── lib/supabaseClient.ts            # Cliente público + cliente con header x-admin-token
    ├── services/
    │   ├── adminAuth.ts                 # Login, verificación, logout y rotación de código vía RPC
    │   ├── menuRepository.ts            # CRUD de carta y configuración contra Supabase RLS
    │   ├── reservationsRepository.ts    # RPCs de cliente + CRUD admin protegido por RLS
    │   └── backupService.ts             # Exportar/Importar respaldo JSON completo
    ├── context/
    │   ├── useApp.ts                    # Contexto aislado + hook useApp (estable con Vite HMR)
    │   └── AppContext.tsx               # AppProvider con hidratación desde Supabase
    ├── hooks/useCancelGraceClock.ts     # Reloj reactivo para ventana de gracia de 20 s
    ├── data/                            # Semillas de respaldo y catálogo base
    ├── components/                      # layout/, landing/, menu/, reservations/, icons/
    └── pages/                           # LandingPage, MenuPage, ReservationsPage y admin/
```

---

## 6. Comandos de Desarrollo

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor local de desarrollo Vite (`http://localhost:5173`) |
| `npm run build` | Verificación TypeScript (`tsc -b`) y compilación de producción (`dist/`) |
| `npm run preview` | Vista previa local del build de producción |
| `npx oxlint src` | Linter estático sobre todo `src/` |

---

## 7. Despliegue en Producción en Vercel

El archivo **`vercel.json`** ya incluye los rewrites SPA (`/(.*) → /index.html`) para que escanear códigos QR que apunten a `/carta`, `/reservas` o `/admin` nunca devuelva `404`, además de caché inmutable para `/fonts/*` y `/images/*`.

### Pasos en Vercel
1. Sube tus cambios a GitHub (`git push`).
2. En **Vercel → Project Settings → Environment Variables**, agrega únicamente las dos variables públicas de Supabase:
   - `VITE_SUPABASE_URL` = URL de tu proyecto Supabase
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = llave pública `sb_publishable_...`
   *(Nunca agregues `service_role` ni códigos de administrador en variables del frontend).*
3. Despliega con el preset **Vite** (`Build Command: npm run build`, `Output Directory: dist`).

### Códigos QR recomendados
- **Mesas físicas:** `https://<tu-dominio>/carta` (entrada directa a la carta en < 1 segundo).
- **Redes sociales y perfil:** `https://<tu-dominio>/` (Landing Cinematográfica).
