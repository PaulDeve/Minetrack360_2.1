import api from './axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

export const authService = {
  login: (data) => api.post('/auth/login', data),
  perfil: () => api.get('/auth/perfil'),
  registrar: (data) => api.post('/auth/register', data),
  roles: () => api.get('/auth/roles'),
};

const crudService = (resource) => ({
  listar: (params) => api.get(`/${resource}`, { params }),
  obtener: (id) => api.get(`/${resource}/${id}`),
  crear: (data, config) => api.post(`/${resource}`, data, config),
  actualizar: (id, data) => api.put(`/${resource}/${id}`, data),
  eliminar: (id) => api.delete(`/${resource}/${id}`),
});

export const guardiaService = crudService('guardias');
export const incidenciaService = crudService('incidencias');
export const personalService = crudService('personal');
export const equipoService = crudService('equipos');
export const checklistService = {
  ...crudService('checklists'),
  plantillas: () => api.get('/checklists/plantillas'),
};
export const permisoTrabajoService = crudService('permisos-trabajo');

export const dashboardService = {
  obtener: () => api.get('/dashboard'),
};

export const reporteService = {
  excelUrl: (tipo) => `${API_URL}/reportes/excel/${encodeURIComponent(tipo)}`,
  pdfUrl: (tipo) => `${API_URL}/reportes/pdf/${encodeURIComponent(tipo)}`,
};
