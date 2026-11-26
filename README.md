# EFSRT - Frontend

Interfaz web del Sistema de Gestión de Prácticas Preprofesionales. Construido con **Next.js 14** + **TypeScript** + **React 18**.

---

## Tabla de Contenidos

- [Instalación](#instalación)
- [Ejecución](#ejecución)
- [Arquitectura](#arquitectura)
- [Páginas](#páginas)
- [Sistema de Roles](#sistema-de-roles)
- [Diseño](#diseño)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Tecnologías](#tecnologías)

---

## Instalación

```bash
cd frontend_efsrt
npm install
```

### Variables de Entorno

Copiar `.env.example` a `.env.local` y ajustar la URL del backend:

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Para **Vercel**, define la misma variable (`NEXT_PUBLIC_API_URL`) en *Project Settings → Environment Variables* con la URL pública del backend, por ejemplo `https://tu-backend.onrender.com`. No incluir la barra final. El prefijo `NEXT_PUBLIC_` es obligatorio para que Next.js exponga el valor al navegador.

---

## Ejecución

```bash
npm run dev
```

Frontend disponible en **http://localhost:3000**.

> **Importante:** El backend Laravel debe estar disponible en la URL configurada en `NEXT_PUBLIC_API_URL` para que el login funcione.

### Iniciar ambos servidores

Desde la raíz del proyecto, ejecutar `iniciar.bat` que inicia backend y frontend automáticamente.

### Comandos disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Iniciar build de producción |
| `npm run lint` | Verificar código con ESLint |

---

## Arquitectura

```
Request → Providers (AuthProvider + Layout)
              ├── Sin sesión → LoginForm (page.tsx)
              └── Con sesión → HeaderNav (sidebar) + MainContent (página)
                                      └── API calls → Backend Laravel
```

### Flujo de Autenticación

1. Usuario ingresa email + contraseña en el LoginForm.
2. Frontend envía `POST /api/login` al backend.
3. Backend retorna `{ user, token }`.
4. Token se guarda en `localStorage`.
5. Todas las peticiones incluyen `Authorization: Bearer {token}`.
6. Al cerrar sesión, se elimina el token y se redirige al login.

---

## Páginas

### Login (`/`)

Formulario glassmorphism con fondo de gradientes animados. Sin sesión muestra login, con sesión muestra el Dashboard.

### Dashboard (`/`)

Panel de control con cards de acceso rápido. Las cards se filtran según el rol del usuario.

### Módulos (`/modulos`)

| Rol | Vista |
|-----|-------|
| Admin/Supervisor | Tabla CRUD con todos los módulos |
| Estudiante | 3 cards estáticas (Módulo 1, 2, 3) con estado y nota |

### Gestión CRUD (7 módulos)

Cada módulo tiene 3 vistas: **Lista**, **Crear** y **Editar**.

| Ruta | Módulo |
|------|--------|
| `/carreras` | Programas académicos |
| `/estudiantes` | Registro de estudiantes |
| `/supervisor` | Personal de supervisión |
| `/carpetas` | Carpetas de práctica |
| `/documentos` | Archivos e informes |
| `/empresas` | Empresas colaboradoras |
| `/encargados` | Personal de empresas |

### Rutas por vista

| Acción | Ruta | Método |
|--------|------|--------|
| Listar | `/{modulo}` | GET |
| Crear | `/{modulo}/create` | POST |
| Editar | `/{modulo}/{id}` | PUT |

---

## Sistema de Roles

| Rol | Acceso |
|-----|--------|
| `admin` | Todos los módulos + CRUD completo |
| `supervisor` | Módulos, Carreras, Estudiantes, Carpetas, Documentos, Empresas, Encargados |
| `estudiante` | Módulos (3 cards), Carreras, Estudiantes, Carpetas, Documentos, Empresas, Encargados, Supervisores (solo lectura) |
| `encargado` | Empresas, Encargados |

### Control de acceso

```tsx
const { hasRole } = useAuth();

// Mostrar elemento solo para admin
{hasRole('admin') && <Button />}

// Mostrar para admin o supervisor
{hasRole('admin', 'supervisor') && <Link />}
```

---

## Diseño

### Paleta de colores

| Variable | Color | Uso |
|----------|-------|-----|
| `--bg-primary` | `#0a0a1a` | Fondo principal |
| `--bg-secondary` | `#111128` | Sidebar, brand |
| `--bg-card` | `rgba(22,22,60,0.6)` | Cards glassmorphism |
| `--accent` | `#7c3aed` | Botones, links, highlights |
| `--accent-light` | `#a78bfa` | Hover, texto activo |
| `--text-primary` | `#f0f0ff` | Texto principal |
| `--text-secondary` | `#8888aa` | Texto secundario |
| `--success` | `#10b981` | Badge activo |
| `--danger` | `#ef4444` | Badge inactivo, botón eliminar |
| `--warning` | `#f59e0b` | Badge pendiente |

### Efectos visuales

- **Login:** Blobs animados flotantes + backdrop-filter blur 40px
- **Sidebar:** Backdrop blur semi-transparente con borde sutil
- **Cards:** Hover con `translateY(-4px)` + sombra glow púrpura + overlay gradiente
- **Botones:** Gradientes con sombras de color + `translateY(-1px)` al hover
- **Inputs:** Glow púrpura al enfocar (`box-shadow`)
- **Títulos:** Gradiente púrpura → azul (`background-clip: text`)
- **Scrollbar:** Personalizada en púrpura

### Responsive

- Desktop: Sidebar fijo (280px) + contenido
- Móvil (<768px): Sidebar oculto, contenido a pantalla completa

---

## Estructura del Proyecto

```
frontend_efsrt/
├── app/
│   ├── carpetas/           # CRUD Carpetas
│   │   ├── [id]/page.tsx   # Editar
│   │   ├── create/page.tsx # Crear
│   │   └── page.tsx        # Listar
│   ├── carreras/           # CRUD Carreras
│   ├── documentos/         # CRUD Documentos
│   ├── empresas/           # CRUD Empresas
│   ├── encargados/         # CRUD Encargados
│   ├── estudiantes/        # CRUD Estudiantes
│   ├── modulos/            # Módulos (student cards + admin CRUD)
│   ├── supervisor/         # CRUD Supervisores
│   ├── globals.css         # Estilos globales (dark theme)
│   ├── layout.tsx          # Root layout + Providers
│   └── page.tsx            # Login + Dashboard
├── components/
│   ├── HeaderNav.tsx       # Sidebar + navbar con roles
│   └── Providers.tsx       # AuthProvider + Layout wrapper
├── lib/
│   ├── api.ts              # API client + interfaces TypeScript
│   └── auth-context.tsx    # Auth context (login, logout, hasRole)
├── public/
├── .env.local              # NEXT_PUBLIC_API_URL
├── globals.css
├── next.config.js
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## Tecnologías

| Tecnología | Versión | Uso |
|------------|---------|-----|
| Next.js | 14.2.5 | Framework React con App Router |
| React | 18.3.1 | UI Library |
| TypeScript | 5.5 | Tipado estático |
| ESLint | 8.57 | Linting |
| CSS Vanilla | — | Estilos globales (sin Tailwind) |
| Fetch API | — | Comunicación HTTP con backend |

---

## Acceso y credenciales (integración)

- Los accesos se gestionan con credenciales institucionales.
- Al registrar **estudiantes** o **supervisores/docentes** (con correo y DNI), el sistema crea su usuario y asigna una **contraseña inicial** (DNI si es válido; en su defecto, una clave por defecto). La credencial inicial se muestra al administrador al momento del registro.
- **Todos los usuarios** (estudiante, supervisor, admin/responsable) pueden cambiar su contraseña desde el sistema: **“Cambiar contraseña”** (requiere contraseña actual).
- Para entornos de prueba/integración, crear usuarios mediante los módulos de administración o seeders controlados del backend, evitando credenciales de prueba públicas en la interfaz.

---

## Licencia

MIT License
