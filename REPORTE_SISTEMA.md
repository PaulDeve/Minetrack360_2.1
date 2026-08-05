# Reporte completo del sistema - MineTrack 360

## 1. Información general

**Nombre:** MineTrack 360  
**Tipo:** Sistema web de gestión para operaciones mineras  
**Objetivo:** digitalizar y centralizar la administración de guardias, incidencias, personal, equipos, permisos de trabajo, checklist de equipos y reportes exportables.

El sistema está orientado a reemplazar procesos manuales y libros físicos de control con una solución web moderna, segura y trazable, con separación clara entre frontend y backend.

---

## 2. Alcance funcional

El sistema cubre las siguientes áreas:

1. **Autenticación y seguridad**
   - Login con JWT.
   - Roles por usuario.
   - Control de acceso por permisos.
   - Contraseñas cifradas con bcrypt.

2. **Dashboard ejecutivo**
   - Indicadores globales.
   - Métricas de seguridad minera.
   - Gráficos estadísticos.
   - Alertas y cumplimiento de certificaciones.

3. **Gestión de guardias**
   - Registro de turnos.
   - Reportes por área.
   - Control de incidencias asociadas al turno.

4. **Gestión de incidencias**
   - Creación, edición, consulta y eliminación.
   - Carga de fotos.
   - Prioridad, estado, acciones correctivas y seguimiento.

5. **Gestión de personal**
   - Registro de trabajadores.
   - Información de cargo, área, turno y estado.
   - Fotografías y certificaciones.
   - Control de vencimientos.

6. **Gestión de equipos**
   - Registro y mantenimiento de maquinaria.
   - Seguimiento de horas y mantenimiento.

7. **Permisos de trabajo**
   - PETAR, IPERC Continuo y ATS.
   - Matriz de riesgo.
   - Aprobación y firma digital.

8. **Checklists de equipo**
   - Inspección pre-uso.
   - Estado Apto / Apto con observaciones / Fuera de servicio.
   - Firmas asociadas.

9. **Reportes y exportación**
   - Generación de reportes en **PDF** y **Excel**.
   - Filtros por tipo.
   - Registro del historial de reportes exportados.

---

## 3. Stack tecnológico

### 3.1 Backend

| Tecnología | Uso |
|---|---|
| Node.js | Runtime principal del backend |
| Express.js | Servidor HTTP y API REST |
| MongoDB | Base de datos principal |
| Mongoose | Modelado y acceso a MongoDB |
| JWT | Autenticación basada en tokens |
| bcrypt | Cifrado de contraseñas |
| Multer | Subida y manejo de archivos/imágenes |
| PDFKit | Generación de reportes PDF |
| ExcelJS | Generación de reportes Excel |
| dotenv | Variables de entorno |
| cors | Control de acceso HTTP |
| morgan | Logging de peticiones |

### 3.2 Frontend

| Tecnología | Uso |
|---|---|
| React | Desarrollo de la interfaz SPA |
| Vite | Servidor de desarrollo y compilación |
| Tailwind CSS | Estilos visuales y diseño responsivo |
| React Router | Navegación entre páginas |
| Axios | Consumo de la API |
| Chart.js | Gráficos y métricas |
| React Hook Form | Formularios controlados |
| React Hot Toast | Notificaciones de usuario |
| Lucide React | Iconografía UI |

### 3.3 Base de datos

- MongoDB local con conexión a `127.0.0.1:27017`.
- Colecciones principales:
  - `usuarios`
  - `personal`
  - `equipos`
  - `guardias`
  - `incidencias`
  - `permisosTrabajo`
  - `checklistsEquipo`
  - `reportes`
  - `auditoria`

---

## 4. Arquitectura del proyecto

La solución está organizada en dos grandes partes:

### Frontend
Ubicado en la carpeta `frontend/`.

- Página de login.
- Layout principal con sidebar y navbar.
- Páginas por módulo:
  - Dashboard
  - Guardias
  - Incidencias
  - Personal
  - Equipos
  - Permisos de trabajo
  - Checklists
  - Reportes

### Backend
Ubicado en la carpeta `backend/`.

- `server.js`: punto de entrada del servidor Express.
- `config/db.js`: conexión a MongoDB.
- `routes/`: endpoints REST por módulo.
- `controllers/`: lógica de negocio.
- `models/`: esquemas Mongoose.
- `middlewares/`: autenticación, autorización, manejo de errores y subida de archivos.
- `utils/`: utilitarios generales y seed de prueba.
- `uploads/`: almacenamiento de imágenes relacionadas con incidencias y personal.

---

## 5. Endpoints principales

### Autenticación
- `POST /api/auth/login`
- `GET /api/auth/perfil`
- `GET /api/auth/roles`

### Dashboard
- `GET /api/dashboard`

### Guardias
- `GET /api/guardias`
- `POST /api/guardias`
- `GET /api/guardias/:id`
- `PUT /api/guardias/:id`
- `DELETE /api/guardias/:id`

### Incidencias
- `GET /api/incidencias`
- `POST /api/incidencias`
- `GET /api/incidencias/:id`
- `PUT /api/incidencias/:id`
- `DELETE /api/incidencias/:id`

### Personal
- `GET /api/personal`
- `POST /api/personal`
- `GET /api/personal/:id`
- `PUT /api/personal/:id`
- `DELETE /api/personal/:id`

### Equipos
- `GET /api/equipos`
- `POST /api/equipos`
- `GET /api/equipos/:id`
- `PUT /api/equipos/:id`
- `DELETE /api/equipos/:id`

### Reportes
- `GET /api/reportes/pdf/:tipo`
- `GET /api/reportes/excel/:tipo`

### Checklists
- `GET /api/checklists/plantillas`
- `GET /api/checklists`
- `POST /api/checklists`

### Permisos de trabajo
- `GET /api/permisos-trabajo`
- `POST /api/permisos-trabajo`

### Salud del sistema
- `GET /api/health`

---

## 6. Modelo funcional por módulos

### Dashboard
- Muestra métricas clave por seguridad, operación y cumplimiento.
- Usa agregaciones sobre MongoDB para enriquecer el panel ejecutivo.

### Guardias
- Representa los turnos mineros.
- Cada guardia agrupa reportes por área, personal a cargo e incidencias vinculadas.

### Incidencias
- Controla eventos, accidentes, fallas operativas o condiciones de riesgo.
- Incluye fotografía, prioridad, estado, causa y acción correctiva.

### Personal
- Administra trabajadores y certificaciones.
- Facilita el filtrado y actualización del estado operativo.

### Equipos
- Controla el parque vehicular y maquinaria minera.
- Permite registrar horas trabajadas y mantenimientos.

### Reportes
- La generación de reportes está centralizada en el controlador de reportes.
- Actualmente se soporta:
  - exportación en **Excel** con `ExcelJS`
  - exportación en **PDF** con `PDFKit`

---

## 7. Seguridad implementada

La aplicación incorpora mecanismos básicos pero útiles para seguridad operativa:

- `bcrypt` para proteger contraseñas.
- `JWT` para autenticación stateless.
- Middleware de autorización por rol.
- Restricción de endpoints según perfil.
- Validaciones de schema en Mongoose.
- Control de errores centralizado.
- Subida de archivos limitada a extensiones de imagen.

---

## 8. Datos de prueba y acceso

El sistema incluye datos de prueba con usuarios demo para validación rápida.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@minetrack360.com` | `admin123` |
| Jefe de Operaciones | `jefe@minetrack360.com` | `jefe12345` |
| Supervisor | `supervisor@minetrack360.com` | `super1234` |
| Seguridad | `seguridad@minetrack360.com` | `seguridad1` |

---

## 9. Puesta en marcha local

### Requisitos
- Node.js 18 o superior
- MongoDB local corriendo
- npm

### Ejecución backend

```bash
cd backend
npm install
npm run dev
```

### Ejecución frontend

```bash
cd frontend
npm install
npm run dev
```

### URLs esperadas
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

---

## 10. Estado verificado en ejecución local

Durante la validación local, la API respondió correctamente en el health check y el frontend respondió con HTTP 200 en el puerto 5173.

Verificación documentada:
- Backend activo en `http://localhost:5000`
- Frontend activo en `http://localhost:5173`
- MongoDB conectado exitosamente a `127.0.0.1`

---

## 11. Observaciones y próximos pasos recomendados

### Fortalezas actuales
- Arquitectura clara y modular.
- Separación explícita entre frontend y backend.
- Generación automática de reportes PDF/Excel.
- Base de datos bien modelada para el caso de uso minero.

### Sugerencias de evolución
- Agregar panel de administración de usuarios avanzado.
- Mejorar notificaciones en tiempo real para incidencias críticas.
- Centralizar más reportes y exportaciones en plantillas visuales estándar.
- Mejorar la validación de archivos y firma digital para procesos operativos.
- Hacer despliegue con almacenamiento persistente para uploads.

---

## 12. Conclusión

MineTrack 360 es un sistema web completo para la gestión operativa minera, con un enfoque ejecutivo, de trazabilidad y seguridad. Su arquitectura actual permite operar de forma local con MongoDB, ejecutar el backend y frontend de manera separada, y generar reportes útiles para la toma de decisiones.
