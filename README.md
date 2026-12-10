# Capitán Nirvana Bar Restaurante (Pasto) · Web App

> **"Aliméntate con Rock and Roll"** · Gastrobar en Pasto, Nariño (Est. Junio 2006)  
> **Sede:** C.C. Galerías · Local 215 (2do Piso), Pasto  
> **WhatsApp:** `300 464 7851` · **Teléfono:** `(602) 723 86 12`  
> **Redes:** Instagram `@capitannirvanaoficial` · Facebook `@capitannirvanapasto`

Aplicación web modular construida con **React + TypeScript + Vite + Tailwind CSS v4** bajo el sistema visual **Modo Dark Nocturno (`#050507`) × Apple Liquid Glass × Mural Rojo Neón (`#ff1f32`)**. Integra cuatro experiencias conectadas sin funciones POS ni carrito de compras:

1. **Landing Cinematográfica (`/`)**: portada sobria con emblema oficial, Los 6 Imperdibles en bento Liquid Glass, Almuerzos & Tiquetera, sede y footer social.
2. **Carta Digital QR (`/carta`)**: acceso directo sin hero (< 1 s), 16 categorías y 196 referencias con precios exactos en COP en blanco puro (`#FFFFFF`), barra sticky con scroll-spy automático, filtros en Apple Bottom Sheet, vista dual (`Carta Rock` / `Tarjetas Glass`), detalle por plato y **Ruleta Rockera**.
3. **Sistema de Reservas (Drawer Global y `/reservas`)**: calendario mensual interactivo, franjas agrupadas, zonas, Pase VIP estilo Apple Wallet con envío a WhatsApp y ventana de gracia de **20 segundos** para reactivar reservas canceladas antes de retirarse de la vista de usuario.
4. **Panel Administrador (`/admin`)**: protegido por PIN (con carga diferida `React.lazy`), CRUD completo de productos, edición rápida inline de precios simples/variantes, gestión de categorías, switch `Disponible / Agotado / Oculto`, editor de destacados y almuerzos, agenda de reservas por horario y respaldo completo en JSON.

---

## 1. Stack Tecnológico

| Tecnología | Versión | Rol en el proyecto |
|---|---|---|
| **Vite** | `^8.4.0` | Bundler ultrarrápido y servidor HMR |
| **React / React DOM** | `^19.3.1` | Librería de interfaz modular |
| **TypeScript** | `~7.0.2` | Tipado estricto (`verbatimModuleSyntax`, `erasableSyntaxOnly`) |
| **Tailwind CSS + `@tailwindcss/vite`** | `^4.3.5` | Sistema utilitario CSS v4 integrado al pipeline de Vite |
| **React Router DOM** | `^7.18.7` | Enrutamiento SPA (`/`, `/carta`, `/reservas`, `/admin`) |
| **Framer Motion** | `^15.0.2` | Microinteracciones, sheets, drawer y transiciones respetando `reducedMotion` |
| **Lucide React** | `^1.89.0` | Iconografía vectorial consistente (sin emojis como íconos UI) |
| **Oxlint** | `^1.94.0` | Linter de alta velocidad para React 19 y TypeScript |

---

## 2. Montaje Inicial desde Cero (Vite + Dependencias)

### Requisitos previos
- **Node.js** `>= 20.19` o `>= 22.x` (probado con Node `v22.19.0`)
- **npm** `>= 10`
- **Python 3** (opcional, únicamente si deseas ejecutar consultas locales con la skill `ui-ux-pro-max`)

### A. Si clonas este repositorio
```powershell
git clone <URL_DEL_REPOSITORIO>
cd Menu_CapitanNirvana
npm install
npm run dev
```

### B. Referencia de cómo se inicializó desde cero con Vite
1. Crear la plantilla base de Vite con React + TypeScript:
   ```powershell
   npm create vite@latest Menu_CapitanNirvana -- --template react-ts
   cd Menu_CapitanNirvana
   npm install
   ```
2. Instalar dependencias de UI, rutas, animaciones y Tailwind CSS v4:
   ```powershell
   npm install react-router-dom framer-motion lucide-react tailwindcss @tailwindcss/vite
   ```
3. Configurar el plugin de Tailwind v4 en `vite.config.ts`:
   ```ts
   import tailwindcss from '@tailwindcss/vite';
   import react from '@vitejs/plugin-react';
   import { defineConfig } from 'vite';

   export default defineConfig({
     plugins: [react(), tailwindcss()],
   });
   ```
4. Importar Tailwind al inicio de `src/index.css`:
   ```css
   @import "tailwindcss";
   ```
5. Colocar los activos oficiales en `public/`:
   - Logo oficial: `public/images/logo-capitan-nirvana.jpg`
   - Fuentes autoalojadas `.woff2`: `public/fonts/`

---

## 3. Skills de Diseño UI/UX Aplicadas y Tipografía Autoalojada

El diseño, la accesibilidad móvil y la limpieza visual del proyecto se guiaron y auditaron mediante las skills instaladas dentro de `.agent/skills/`:

### Skills activas en el workspace
1. **`impeccable`** (`.agent/skills/impeccable/`):
   - **Craft Floor & Auditoría:** contraste nocturno AAA (precios `#FFFFFF` con `tabular-nums` y sombra de legibilidad), superficies nativas del navegador estilizadas (`::selection`, `caret-color`, scrollbars oscuros, `:focus-visible`), `prefers-reduced-motion` y cero emojis como íconos de interfaz.
   - **Distill (simplificación):** eliminación de elementos redundantes y puntos parpadeantes decorativos en el Header y el Hero, manteniendo únicamente **`Gastrobar Capitán Nirvana`** y dos CTAs principales.
   - **Fuentes autoalojadas (`font-fetch`):** se descargaron e integraron localmente en `public/fonts/`:
     ```powershell
     .agent\skills\impeccable\scripts\impeccable.cmd font-fetch "Oswald" --weights 500,600,700
     .agent\skills\impeccable\scripts\impeccable.cmd font-fetch "Barlow" --weights 400,500,600,700,800
     ```
     - **Oswald (500–700):** tipografía condensada de cartel rock para titulares, banderines y nombres de platos (con acentos y ñ completos).
     - **Barlow (400–800):** neo-grotesca limpia para descripciones, formularios, precios y panel admin (reemplazando fuentes genéricas sobreusadas).
   - **QA Visual Responsive (`shot`):** capturas verificadas en móvil (`360x800`) y escritorio (`1440x900`) sobre `/`, `/carta`, `/reservas` y `/admin`:
     ```powershell
     npm run build
     npx vite preview --port 4173 --host 127.0.0.1
     .agent\skills\impeccable\scripts\impeccable.cmd shot http://127.0.0.1:4173/ --viewport 360x800,1440x900 --full
     ```

2. **`ui-ux-pro-max`** (`.agent/skills/ui-ux-pro-max/`):
   - Consultas de arquitectura de diseño, estados hover estables sin layout shift, `cursor-pointer` consistente e iconografía SVG uniforme:
     ```powershell
     python .agent/skills/ui-ux-pro-max/scripts/search.py "rock gastrobar restaurant dark glassmorphism qr menu reservations" --design-system -p "Capitan Nirvana"
     ```

### Reglas del Sistema Visual
- **Modo Dark Nocturno exclusivo (`#050507`)**, sin interruptor claro/oscuro.
- **Mural Rojo Neón (`#ff1f32`):** capa fija vectorial SVG con guitarras eléctricas (Les Paul y Flying V), batería de rock, botella estilo Jack Daniel's No. 7, copa de cóctel y bandas legendarias (*Mötley Crüe, AC⚡DC, Nirvana, Guns N' Roses, Soda Stereo, Metallica, Led Zeppelin, Rolling Stones*) + viñeta radial de legibilidad.
- **Apple Liquid Glass optimizado:** `backdrop-filter: blur(26px) saturate(215%) brightness(1.08)` en escritorio con spotlight interactivo de cursor (`--mx`, `--my`), y degradado controlado (`blur(14px–16px)`) en `@media (max-width: 768px)` para mantener 60 fps fluidos en teléfonos.
- **Fidelidad a la carta PDF:** banderines en Liquid Glass tintado con borde superior luminoso del color original y placa centrada enmarcada en blanco, columnas dobles (`Normal | Vaso Michelada` y `Botella | Media / 1/2`), insignia `(nuevo producto)`, ícono vectorial lengua *Stones*, ají picante, rayo `Soda AC⚡DC` y sello *Helado Gourmet Popsy*.

---

## 4. Arquitectura de Carpetas

```text
Menu_CapitanNirvana/
├── index.html                           # Documento base ES, favicon y metadatos dark
├── package.json                         # Scripts y dependencias Vite 8 + React 19
├── vite.config.ts                       # Configuración Vite + @tailwindcss/vite
├── vercel.json                          # Rewrites SPA + caché de fuentes e imágenes en Vercel
├── public/
│   ├── fonts/                           # Fuentes autoalojadas Oswald y Barlow (.woff2)
│   └── images/
│       └── logo-capitan-nirvana.jpg     # Logo oficial de Capitán Nirvana
└── src/
    ├── main.tsx                         # Punto de entrada React
    ├── App.tsx                          # Enrutador, MotionConfig, Suspense y overlays globales
    ├── index.css                        # Tokens .cn-shell, Liquid Glass, mural neón y @font-face
    ├── types/
    │   └── index.ts                     # Tipos TS (MenuCategory, MenuItem, Reservation, SiteConfig...)
    ├── utils/
    │   └── formatters.ts                # Formato COP, fechas ES, franjas, lógica ventana 20 s
    ├── data/
    │   ├── categoriesSeed.ts            # 16 categorías con colores PDF y encabezados dobles
    │   ├── menuSeed.ts                  # Semilla exacta de referencias, variantes y descripciones
    │   ├── siteConfigSeed.ts            # Marca, C.C. Galerías Local 215, 6 Imperdibles y Almuerzos
    │   └── reservationsSeed.ts          # Reservas iniciales de ejemplo
    ├── services/
    │   ├── menuRepository.ts            # Repositorio asíncrono de carta/configuración (localStorage)
    │   ├── reservationsRepository.ts    # Repositorio asíncrono de reservas con marca cancelledAt
    │   ├── backupService.ts             # Exportación e importación de respaldo completo JSON
    │   └── adminAuth.ts                 # Gestión de PIN local (VITE_ADMIN_PIN / localStorage)
    ├── context/
    │   ├── useApp.ts                    # Contexto aislado + hook useApp (estabilidad Vite HMR)
    │   └── AppContext.tsx               # AppProvider con estado global reactivo
    ├── hooks/
    │   └── useCancelGraceClock.ts       # Reloj ligero activo solo durante ventanas de 20 s
    ├── components/
    │   ├── icons/RockIcons.tsx          # SVGs de categorías, Stones, Ají, AC⚡DC y redes sociales
    │   ├── layout/                      # Navbar, NeonRockBackground, Footer, DynamicIsland
    │   ├── landing/                     # LandingHero, FeaturedBento, LunchAndVenueSection
    │   ├── menu/                        # SlimMenuBar, FiltersSheet, CategoryRibbonGlass,
    │   │                                # CartaRockList, AppleGlassGrid, ItemDetailSheet,
    │   │                                # MenuBadges, RockRouletteModal
    │   └── reservations/                # ReservationsDrawer, InteractiveCalendar, TimeSlotPicker,
    │                                    # VipWalletPass, ReservationLookup
    └── pages/
        ├── LandingPage.tsx              # Ruta /
        ├── MenuPage.tsx                 # Ruta /carta (QR directo + scroll-spy)
        ├── ReservationsPage.tsx         # Ruta /reservas
        └── admin/                       # Ruta /admin (lazy-loaded)
            ├── AdminPage.tsx
            ├── AdminLogin.tsx
            ├── AdminDashboard.tsx
            ├── AdminMenuManager.tsx
            └── AdminReservationsManager.tsx
```

---

## 5. Variables de Entorno y Comandos

### Variables de entorno (`.env.local`)
Crea un archivo `.env.local` en la raíz si deseas definir un PIN personalizado para `/admin` (si no se define, el PIN inicial por defecto es **`2006`**):

```env
VITE_ADMIN_PIN=2006
```

> El PIN también puede cambiarse en tiempo real desde **Panel Admin → Respaldo JSON & Seguridad**.

### Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm run dev` | Levanta el servidor local de desarrollo Vite (`http://localhost:5173`) |
| `npm run build` | Verifica tipos con `tsc -b` y genera el bundle optimizado en `dist/` |
| `npm run preview` | Sirve localmente la compilación de producción (`dist/`) para QA |
| `npx oxlint src` | Ejecuta el linter en todo `src/` (0 errores y 0 advertencias) |

---

## 6. Reglas Funcionales Destacadas

- **Sin POS ni audio:** no hay carrito de compras, botones de "Agregar a comanda" ni reproductores de audio.
- **Cancelación y reactivación de reservas (ventana de 20 segundos):**
  - Cuando un cliente cancela una reserva desde **Buscar / Registradas**, el repositorio guarda `cancelledAt` en `localStorage`.
  - Durante **20 segundos** aparece una barra de progreso y un botón **`Reactivar (Xs)`** con conteo regresivo en vivo.
  - Si transcurren los 20 segundos sin reactivarla (incluso recargando la página o cerrando el panel), la reserva se retira automáticamente de la vista del cliente y deberá crear una nueva reserva.
  - En `/admin`, el historial completo permanece auditable para recepción y gerencia.
- **Panel Admin en tiempo real (`/admin`):** cualquier cambio de precio (simple o por variante), foto URL, etiqueta o estado (`Disponible / Agotado / Oculto`) se refleja inmediatamente en `/carta` y `/`.

---

## 7. Despliegue en Producción en Vercel

El repositorio ya incluye **`vercel.json`** en la raíz con:
- **Rewrites SPA** (`/(.*) → /index.html`): garantiza que al escanear un **código QR de mesa** que apunte directamente a `/carta`, `/reservas` o `/admin` (o al recargar la página) nunca ocurra un error `404` en Vercel.
- **Headers de caché inmutable** para `/fonts/*` (1 año) y `/images/*` (30 días) en el Edge CDN de Vercel.

### Opción A: Despliegue continuo desde GitHub (Recomendado)
1. Sube el proyecto a un repositorio en **GitHub** (o GitLab / Bitbucket):
   ```powershell
   git add .
   git commit -m "docs: documentacion completa y configuracion de despliegue Vercel"
   git push origin main
   ```
2. Entra a [vercel.com](https://vercel.com), haz clic en **Add New → Project** e importa tu repositorio `Menu_CapitanNirvana`.
3. Verifica la configuración detectada automáticamente (Vercel leerá `vercel.json`):
   - **Framework Preset:** `Vite`
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. En **Environment Variables**, agrega tu PIN de administración:
   - **Name:** `VITE_ADMIN_PIN`
   - **Value:** `<tu_clave_secreta_de_admin>`
   - **Environments:** Production, Preview, Development
5. Haz clic en **Deploy**. En ~30 segundos obtendrás tu URL pública HTTPS (ej. `https://capitan-nirvana.vercel.app`).
6. *(Opcional)* En **Project Settings → Domains**, conecta un dominio propio (por ejemplo `capitannirvana.com` o `carta.capitannirvana.com`).

### Opción B: Despliegue directo desde la terminal con Vercel CLI
1. Instala Vercel CLI globalmente:
   ```powershell
   npm install -g vercel
   ```
2. Inicia sesión y enlaza el proyecto:
   ```powershell
   vercel login
   vercel
   ```
3. Configura la variable de entorno de producción si lo deseas:
   ```powershell
   vercel env add VITE_ADMIN_PIN production
   ```
4. Publica a producción:
   ```powershell
   vercel --prod
   ```

### Configuración recomendada para los Códigos QR de Mesa
- Genera el QR físico de las mesas apuntando directamente a:
  ```text
  https://<tu-dominio>/carta
  ```
  De este modo el comensal aterriza directo en los platos en menos de 1 segundo, sin hero encima y con barra sticky compacta.
- Para enlaces de Instagram/Facebook/bio de marca, utiliza la URL raíz (`https://<tu-dominio>/`) para mostrar la Landing Cinematográfica.

---

## 8. Migración Futura a Base de Datos Real (Supabase / Firebase)

Toda la capa de datos está aislada detrás de interfaces asíncronas (`Promise`) en dos archivos:
- `src/services/menuRepository.ts`
- `src/services/reservationsRepository.ts`
- `src/services/adminAuth.ts` (listo para reemplazar el PIN local por Supabase Auth / Firebase Auth)

Para conectar un backend persistente compartido entre todos los dispositivos del restaurante, solo necesitas reemplazar la implementación interna de `localStorage` en esos tres servicios manteniendo las mismas firmas `Promise`, sin modificar ningún componente de interfaz ni páginas.
