# Capitán Nirvana Bar Restaurante · Web App

> **"Aliméntate con Rock and Roll"** · Gastrobar en Pasto, Nariño (Est. Junio 2006)  
> **Sede:** C.C. Galerías · Local 215 (2do Piso), Pasto  
> **WhatsApp:** `300 464 7851` · **Teléfono:** `(602) 723 86 12`  
> **Redes:** Instagram `@capitannirvanaoficial` · Facebook `@capitannirvanapasto`

Aplicación web oficial de **Capitán Nirvana Bar Restaurante**, diseñada para consulta rápida desde mesa mediante código QR, exploración de marca y reservas en línea. Combina una estética **Dark Nocturno (`#050507`)**, superficies **Liquid Glass** optimizadas para dispositivos móviles y sincronización en la nube con PostgreSQL administrado.

---

## Experiencias Principales

- **Portada Institucional (`/`):** presentación de marca (*Gastrobar Capitán Nirvana*), selección curada de imperdibles, información de almuerzos y tiquetera, ubicación y enlaces directos a redes sociales.
- **Carta Digital QR (`/carta`):** acceso inmediato sin pantallas intermedias, catálogo completo organizado en 16 categorías y 196 referencias con precios en COP de alto contraste (`#FFFFFF`), búsqueda en vivo, barra de categorías con seguimiento automático de desplazamiento (*scroll-spy*), filtros avanzados, vista dual (*Carta Rock* y *Tarjetas*), ficha detallada por producto y **Ruleta Rockera** para recomendaciones.
- **Reservas en Línea (`/reservas` y panel deslizable global):** calendario mensual interactivo, franjas horarias con disponibilidad en tiempo real, selección de zona y ocasión, comprobante digital estilo *Wallet* con confirmación directa a WhatsApp y gestión ágil de reservas del visitante.
- **Administración Operativa:** módulo interno de acceso restringido para la gestión de catálogo, disponibilidad, precios y agenda de reservas en tiempo real.

---

## Stack Tecnológico

| Tecnología | Propósito |
| --- | --- |
| **React 19 + TypeScript** | Interfaz modular con tipado estricto |
| **Vite** | Entorno de desarrollo rápido y empaquetado de producción |
| **Tailwind CSS v4** | Sistema de estilos utilitario y tokens visuales |
| **React Router** | Navegación SPA fluida entre vistas |
| **Framer Motion** | Transiciones y microinteracciones con soporte `reducedMotion` |
| **Lucide React** | Iconografía vectorial uniforme |
| **Supabase (PostgreSQL)** | Persistencia en la nube, consultas en tiempo real y control de acceso en servidor |
| **Oxlint** | Análisis estático de calidad y reglas de React/TypeScript |

---

## Diseño y Rendimiento

- **Contraste nocturno:** pensado para lectura cómoda en ambientes con baja iluminación, con tipografía tabular (`tabular-nums`) para precios.
- **Tipografía autoalojada:** fuentes **Oswald** y **Barlow** servidas localmente desde `public/fonts/` para eliminar dependencias externas y evitar saltos visuales.
- **Responsive Mobile-First:** probado de `360px` a pantallas de escritorio, con efectos *Liquid Glass* calibrados para desplazamiento fluido en teléfonos.

---

## Estructura General

```text
Menu_CapitanNirvana/
├── index.html          # Documento raíz y metadatos
├── package.json        # Dependencias y scripts
├── vite.config.ts      # Configuración de Vite y Tailwind CSS
├── vercel.json         # Rewrites SPA y cabeceras de caché para activos estáticos
├── public/
│   ├── fonts/          # Tipografías autoalojadas (.woff2)
│   └── images/         # Activos gráficos e identidad de marca
└── src/
    ├── components/     # Módulos UI (layout, portada, carta, reservas, íconos)
    ├── context/        # Estado global e hidratación de datos
    ├── data/           # Catálogo base y configuración inicial
    ├── hooks/          # Hooks reutilizables de interfaz
    ├── lib/            # Inicialización de clientes externos
    ├── pages/          # Vistas de aplicación
    ├── services/       # Capa de repositorios y comunicación con la API
    ├── types/          # Contratos y modelos TypeScript
    └── utils/          # Utilidades de formato y fechas
```

---

## Desarrollo Local

### Requisitos
- **Node.js** `>= 20.19` (recomendado `22.x`)
- **npm** `>= 10`

### Instalación
```powershell
git clone <URL_DEL_REPOSITORIO>
cd Menu_CapitanNirvana
npm install
```

### Variables de Entorno
Crea un archivo `.env.local` en la raíz del proyecto con las credenciales públicas de conexión al proyecto en Supabase (los archivos `.env*` están excluidos en `.gitignore` y nunca deben subirse al repositorio):

```env
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=<tu-llave-publica>
```

### Comandos Disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor local de desarrollo (`http://localhost:5173`) |
| `npm run build` | Verifica tipos con TypeScript (`tsc -b`) y genera el bundle en `dist/` |
| `npm run preview` | Sirve localmente la compilación de producción |
| `npx oxlint src` | Ejecuta el análisis estático sobre `src/` |

---

## Seguridad y Privacidad

- Ninguna credencial administrativa ni clave privada se almacena en el código fuente, en las variables `VITE_*` ni en el historial del repositorio.
- Todo el control de acceso y la protección de datos personales de los clientes se aplican directamente del lado del servidor mediante políticas de seguridad a nivel de fila (**RLS**) en PostgreSQL.
- El archivo `.gitignore` excluye cualquier archivo `.env*` para prevenir fugas accidentales de configuración local.

---

## Despliegue en Producción (Vercel)

El proyecto está configurado para desplegarse como aplicación estática SPA en **Vercel**, conectándose por HTTPS al backend administrado en **Supabase**. El archivo `vercel.json` garantiza el enrutamiento correcto de todas las rutas SPA y la caché inmutable para fuentes e imágenes.

1. Configura en **Vercel → Settings → Environment Variables** (`Production`, `Preview` y `Development`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY` *(o `VITE_SUPABASE_PUBLISHABLE_KEY`)*
2. Usa el preset **Vite**:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Lanza o actualiza el despliegue desde la rama `main`.

### Enlaces QR Recomendados
- **Mesas del establecimiento:** `https://<tu-dominio>/carta`
- **Redes sociales y bio:** `https://<tu-dominio>/`

---

© 2026 Capitán Nirvana Bar Restaurante · Pasto, Nariño. Todos los derechos reservados.
