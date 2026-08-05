# MineTrack 360 — Sistema Inteligente de Gestión de Guardias e Incidencias Mineras

Proyecto universitario desarrollado para **MINSUR S.A.**, basado en el Caso de Estudio 2. Reemplaza los
libros físicos de guardias e incidencias por un sistema web moderno, con dashboard en tiempo real,
control de personal y equipos, y generación de reportes en Excel/PDF.

## Stack tecnológico

| Capa      | Tecnologías |
|-----------|-------------|
| Frontend  | React 18 + Vite, Tailwind CSS, React Router, Axios, React Hook Form, Chart.js, Lucide Icons |
| Backend   | Node.js, Express.js, JWT, bcrypt, Multer, dotenv, CORS |
| Base de datos | MongoDB + Mongoose |
| Reportes  | ExcelJS (Excel) y PDFKit (PDF) |

## Estructura del proyecto

```
minetrack360/
├── backend/
│   ├── config/db.js                # Conexión a MongoDB
│   ├── models/                     # Schemas Mongoose (7 colecciones)
│   ├── controllers/                # Lógica de negocio de la API
│   ├── routes/                     # Definición de endpoints REST
│   ├── middlewares/                # Auth (JWT), roles, errores, subida de imágenes
│   ├── utils/                      # generateToken, crudFactory, seed.js
│   ├── uploads/                    # Fotografías subidas (incidencias/personal)
│   ├── server.js                   # Punto de entrada Express
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/                    # Cliente Axios + servicios por módulo
    │   ├── context/                # AuthContext, ThemeContext (modo oscuro)
    │   ├── components/ui/          # StatCard, Modal, Badge, Loader, Pagination, ConfirmDialog
    │   ├── components/layout/      # Sidebar, Navbar
    │   ├── layouts/DashboardLayout.jsx
    │   └── pages/                  # Login, Dashboard, Guardias, Incidencias, Personal, Equipos, Reportes
    └── tailwind.config.js
```

## Modelo de datos (MongoDB)

- **usuarios** — cuentas del sistema, contraseña cifrada con bcrypt, 9 roles (Administrador, Jefe de
  Operaciones, Supervisor, Seguridad, Voladura, Sostenimiento, Explotación, Acarreo, Mantenimiento).
- **personal** — trabajadores de mina (código, área, cargo, turno, estado, fotografía) con arreglo
  `certificaciones` (nombre, entidad emisora, fecha de vencimiento) para control de cumplimiento
  normativo (exámenes médicos, licencias, cursos obligatorios).
- **equipos** — maquinaria (Jumbo, Scooptram, Volquete, Compresor, Perforadora, Excavadora), con horas
  trabajadas y mantenimientos.
- **guardias** — representa un **turno completo de la mina** (uno de los 3 turnos reales definidos
  por MINSUR S.A. — San Rafael), con un `jefeGuardia` responsable y un arreglo `reportesPorArea` que
  contiene el reporte de cada área participante (Voladura, Sostenimiento, Explotación, Acarreo,
  Mantenimiento, Seguridad), replicando el libro físico de reportes. Cada guardia agrupa además el
  arreglo de incidencias ocurridas durante ese turno.
- **incidencias** — referencia a `guardia`, `responsable` y opcionalmente `equipoInvolucrado`; incluye
  tipo, prioridad, estado, hora, ubicación (nivel/labor/veta), acción correctiva y fotografías (Multer).
  Los campos `incapacitante` y `diasPerdidos` alimentan los índices de seguridad minera.
- **permisosTrabajo** — PETAR, IPERC Continuo y ATS digitales, con matriz de riesgo
  (probabilidad x severidad), trabajadores autorizados, supervisor y firma digital.
- **checklistsEquipo** — inspección pre-uso diaria del operador (distinta del mantenimiento), con
  ítems de verificación, resultado (Apto / Apto con observaciones / Fuera de servicio) y firma digital.
- **reportes** — historial de exportaciones generadas (Excel/PDF) con filtros usados.
- **auditoria** — registro de acciones sensibles (ej. inicios de sesión).

## Requisitos previos

- Node.js 18 o superior
- MongoDB corriendo localmente (`mongodb://127.0.0.1:27017`) o una URI de MongoDB Atlas
- npm

## Instalación y ejecución paso a paso

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edita .env si tu MongoDB o JWT_SECRET son distintos
npm run seed     # Crea usuarios y datos de prueba
npm run dev      # Levanta la API en http://localhost:5000
```

> El script `seed.js` carga **datos de prueba fieles al Caso de Estudio 2** (MINSUR S.A. — Unidad
> San Rafael): 6 guardias reales transcritas del libro físico (03 al 05 de abril, en los 3 turnos),
> con sus reportes por área y las 16 incidencias mencionadas explícitamente en el documento (tiro
> fallado, desprendimiento de un bloque de roca de 40 kg, falla hidráulica de un Jumbo, pinchazo de
> un Scooptram, cable recalentado, trabajador sin EPP, entre otras).

Usuarios de prueba creados por el seed (correo / contraseña):

| Rol | Correo | Contraseña |
|-----|--------|------------|
| Administrador | admin@minetrack360.com | admin123 |
| Jefe de Operaciones | jefe@minetrack360.com | jefe12345 |
| Supervisor | supervisor@minetrack360.com | super1234 |
| Seguridad | seguridad@minetrack360.com | seguridad1 |

### 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev       # Levanta la app en http://localhost:5173
```

El frontend usa un proxy de Vite (`vite.config.js`) para redirigir `/api` y `/uploads` hacia
`http://localhost:5000`, así que no necesitas configurar CORS manualmente en desarrollo.

### 3. Ingresar al sistema

Abre `http://localhost:5173`, inicia sesión con cualquiera de las credenciales de prueba y explora:

1. **Panel Principal** — tarjetas de resumen, **índices de seguridad minera** (Frecuencia, Severidad,
   Accidentabilidad), 4 gráficos (Chart.js) y alertas de cumplimiento (certificaciones por vencer),
   todo alimentado por agregaciones de MongoDB.
2. **Guardias** — registro de los 3 turnos reales de la mina (06:00–14:00, 14:00–22:00, 22:00–06:00),
   con reportes dinámicos por área e incidencias anidadas.
3. **Incidencias** — CRUD completo con carga de fotografías (Multer) y acción correctiva.
4. **Personal** — gestión de trabajadores con foto, estado y **certificaciones con control de
   vencimiento** (examen médico, licencias, cursos obligatorios).
5. **Equipos** — control de maquinaria y mantenimientos.
6. **Permisos de Trabajo** — PETAR / IPERC Continuo / ATS digitales con matriz de riesgo interactiva
   y firma digital del supervisor que autoriza.
7. **Checklists Pre-uso** — inspección diaria del operador antes de usar un equipo, con plantillas
   sugeridas por tipo de maquinaria y firma digital.
8. **Reportes** — exportación a Excel (ExcelJS) y PDF (PDFKit) por tipo de reporte.

Usa el ícono de sol/luna en la barra superior para alternar el **modo oscuro**.

## Seguridad implementada

- Contraseñas cifradas con `bcrypt` (nunca se devuelven en las respuestas de la API).
- Autenticación stateless con `JWT` (expiración configurable vía `.env`).
- Middleware `authorize(...)` para restringir endpoints por rol (ej. solo Administrador puede eliminar).
- Validaciones de Mongoose (`required`, `enum`, `unique`) y manejo centralizado de errores
  (`errorMiddleware.js`), incluyendo duplicados (`E11000`) y errores de casteo de IDs.
- Subida de archivos restringida a imágenes (`jpeg`, `jpg`, `png`, `webp`) con límite de 5 MB.

## Notas para producción

- Cambia `JWT_SECRET` por un valor robusto y mantenlo fuera del control de versiones.
- Sirve `uploads/` desde un almacenamiento persistente (S3, Cloud Storage) en un despliegue real.
- Ejecuta `npm run build` en `frontend/` y sirve el contenido de `dist/` con un servidor estático o
  detrás del propio Express (`express.static`).
- Considera un rate limiter (ej. `express-rate-limit`) para el endpoint `/api/auth/login`.

## Próximos pasos sugeridos

- Panel de administración de usuarios (alta/baja/edición de roles) desde el frontend.
- Notificaciones en tiempo real (WebSockets) para incidencias críticas.
- Firma digital / checklist de cierre de guardia.
