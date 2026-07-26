export interface Carrera { id_carrera?: number; nombre_carrera: string; duracion: string; estado: string; }
export interface Estudiante { id_estudiante?: number; codigo_estudiante: string; nombres: string; apellidos: string; correo: string; telefono: string; dni: string; estado: string; }
export interface Supervisor { id_supervisor?: number; codigo_supervisor: string; nombres: string; apellidos: string; correo: string; telefono: string; dni: string; estado: string; }
export interface Modulo { id_modulo?: number; id_estudiante?: number; numero_modulo: number; nombre_modulo: string; nota_final?: number; fecha_inicio?: string; fecha_fin?: string; estado: string; }
export interface Carpeta { id_carpeta?: number; id_documento?: number; id_supervisor?: number; horas_acumuladas?: number; horas_requeridas?: number; fecha_inicio_practicas?: string; fecha_fin_practicas?: string; estado_general: string; }
export interface Documento { id_documento?: number; titulo: string; descripcion: string; archivo_url: string; estado: string; }
export interface Empresa { id_empresa?: number; id_carpeta?: number; ruc: string; razon_social: string; sector_economico: string; direccion: string; ciudad: string; telefono_empresa: string; }
export interface Encargado { id_encargado?: number; codigo_encargado: string; nombres: string; apellidos: string; correo: string; telefono: string; dni: string; empresa: string; cargo: string; estado: string; }

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request(endpoint: string, options?: RequestInit) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };

  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    throw new Error('No autorizado');
  }

  if (!res.ok) {
    const e = await res.json().catch(() => ({}));
    throw new Error(e.message || 'Error');
  }

  return res.json();
}

export const authApi = {
  login: (email: string, password: string) =>
    request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request('/api/logout', { method: 'POST' }),
  user: () => request('/api/user'),
};

export const carrerasApi = {
  listar: () => request('/api/carreras'),
  obtener: (id: number) => request(`/api/carreras/${id}`),
  crear: (data: any) =>
    request('/api/carreras', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/carreras/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/carreras/${id}`, { method: 'DELETE' }),
};

export const estudiantesApi = {
  listar: () => request('/api/estudiantes'),
  obtener: (id: number) => request(`/api/estudiantes/${id}`),
  crear: (data: any) =>
    request('/api/estudiantes', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/estudiantes/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/estudiantes/${id}`, { method: 'DELETE' }),
};

export const modulosApi = {
  listar: () => request('/api/modulos'),
  obtener: (id: number) => request(`/api/modulos/${id}`),
  crear: (data: any) =>
    request('/api/modulos', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/modulos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/modulos/${id}`, { method: 'DELETE' }),
};

export const carpetasApi = {
  listar: () => request('/api/carpetas'),
  obtener: (id: number) => request(`/api/carpetas/${id}`),
  crear: (data: any) =>
    request('/api/carpetas', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/carpetas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/carpetas/${id}`, { method: 'DELETE' }),
};

export const supervisoresApi = {
  listar: () => request('/api/supervisores'),
  obtener: (id: number) => request(`/api/supervisores/${id}`),
  crear: (data: any) =>
    request('/api/supervisores', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/supervisores/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/supervisores/${id}`, { method: 'DELETE' }),
};

export const documentosApi = {
  listar: () => request('/api/documentos'),
  obtener: (id: number) => request(`/api/documentos/${id}`),
  crear: (data: any) =>
    request('/api/documentos', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/documentos/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/documentos/${id}`, { method: 'DELETE' }),
};

export const empresasApi = {
  listar: () => request('/api/empresas'),
  obtener: (id: number) => request(`/api/empresas/${id}`),
  crear: (data: any) =>
    request('/api/empresas', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/empresas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/empresas/${id}`, { method: 'DELETE' }),
};

export const encargadosApi = {
  listar: () => request('/api/encargados'),
  obtener: (id: number) => request(`/api/encargados/${id}`),
  crear: (data: any) =>
    request('/api/encargados', { method: 'POST', body: JSON.stringify(data) }),
  actualizar: (id: number, data: any) =>
    request(`/api/encargados/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  eliminar: (id: number) =>
    request(`/api/encargados/${id}`, { method: 'DELETE' }),
};
