export interface Carrera { id_carrera?: number; nombre_carrera: string; duracion: string; estado: string; }
export interface Estudiante { id_estudiante?: number; codigo_estudiante: string; nombres: string; apellidos: string; correo: string; telefono: string; dni: string; estado: string; semestre_actual?: number; id_programa?: number; id_plan?: number; }
export interface Supervisor { id_supervisor?: number; user_id?: number | null; codigo_supervisor: string; nombres: string; apellidos: string; correo: string; telefono: string; dni: string; estado: string; }

export interface AccesoItem {
  tipo: 'estudiante' | 'supervisor';
  id: number;
  codigo?: string | null;
  nombres: string;
  apellidos: string;
  dni?: string | null;
  correo_registro?: string | null;
  correo_acceso?: string | null;
  programa?: string | null;
  estado_registro?: string | null;
  tiene_acceso: boolean;
  user_id?: number | null;
  user_estado?: string | null;
  user_roles?: string | null;
  ruta_editar: string;
}

export interface AccesosPanel {
  resumen: {
    estudiantes_total: number;
    estudiantes_con_acceso: number;
    estudiantes_sin_acceso: number;
    supervisores_total: number;
    supervisores_con_acceso: number;
    supervisores_sin_acceso: number;
  };
  estudiantes: AccesoItem[];
  supervisores: AccesoItem[];
}
export interface Modulo { id_modulo?: number; id_estudiante?: number; numero_modulo: number; nombre_modulo: string; nota_final?: number; fecha_inicio?: string; fecha_fin?: string; estado: string; }
export interface Carpeta { id_carpeta?: number; id_documento?: number; id_supervisor?: number; horas_acumuladas?: number; horas_requeridas?: number; fecha_inicio_practicas?: string; fecha_fin_practicas?: string; estado_general: string; }
export interface Documento { id_documento?: number; titulo: string; descripcion: string; archivo_url: string; estado: string; }
export interface Empresa {
  id_empresa?: number;
  id_carpeta?: number;
  ruc: string;
  razon_social: string;
  sector_economico: string;
  direccion: string;
  ciudad: string;
  telefono_empresa: string;
  tiene_convenio?: boolean;
  estado_convenio?: string;
  fecha_convenio_inicio?: string;
  fecha_convenio_fin?: string;
  contacto_nombre?: string;
  contacto_telefono?: string;
  contacto_correo?: string;
}
export interface Encargado { id_encargado?: number; codigo_encargado: string; nombres: string; apellidos: string; correo: string; telefono: string; dni: string; empresa: string; cargo: string; estado: string; }
export interface ProgramaEstudio {
  id_programa: number;
  codigo: string;
  nombre: string;
  nivel: string;
  duracion_semestres: number;
  estado: string;
  planes?: any[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

async function request<T = any>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const isFormData = options?.body instanceof FormData;

  const userHeaders = { ...((options?.headers as Record<string, string>) || {}) };
  if (isFormData) {
    delete userHeaders['Content-Type'];
  }
  const mergedContentType = isFormData
    ? userHeaders
    : { 'Content-Type': 'application/json', ...userHeaders };

  const headers: Record<string, string> = {
    ...mergedContentType,
    'Accept': 'application/json',
  };

  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const readBody = async () => {
    const text = await res.text().catch(() => '');
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      // Si PHP imprimió warnings/HTML antes del JSON, intenta extraer el objeto JSON
      const start = text.indexOf('{');
      const end = text.lastIndexOf('}');
      if (start !== -1 && end > start) {
        try { return JSON.parse(text.slice(start, end + 1)); } catch {}
      }
      return { __raw: text };
    }
  };

  if (res.status === 401) {
    if (typeof window !== 'undefined') {
      const isAuthEndpoint =
        endpoint.includes('/api/login') ||
        endpoint.includes('/api/forgot-password') ||
        endpoint.includes('/api/reset-password');
      if (!isAuthEndpoint) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/';
      }
    }
    const e401: any = await readBody();
    if (e401?.message && typeof e401.message === 'string' && e401.message.trim()) {
      throw new Error(e401.message);
    }
    throw new Error('No autorizado');
  }

  if (!res.ok) {
    const e: any = await readBody();

    let mensaje = '';
    // Para errores de validación (422), el mensaje específico del campo suele estar en `errors`
    if (e?.errors && typeof e.errors === 'object') {
      const valores = Object.values(e.errors).flat().filter(Boolean);
      if (valores.length > 0) {
        mensaje = valores.map((v) => String(v)).join(' ');
      }
    }
    if (!mensaje && e?.message && typeof e.message === 'string' && e.message.trim()) {
      mensaje = e.message;
    }

    if (!mensaje) {
      if (res.status === 413) mensaje = 'El archivo es demasiado grande para el servidor. Verifica el límite de subida (PHP/servidor) y que no supere 50 MB.';
      else if (res.status === 419) mensaje = 'La sesión expiró o la solicitud no fue aceptada. Recarga la página e inicia sesión nuevamente.';
      else if (res.status === 422) mensaje = 'No se pudo procesar el archivo. Verifica formato (PDF/JPG/JPEG/PNG/DOC/DOCX), tamaño permitido y que hayas seleccionado un archivo válido.';
      else if (res.status === 500) mensaje = 'Error interno del servidor al procesar la solicitud. Revisa los registros del backend (storage/logs/laravel.log).';
      else if (e?.__raw && typeof e.__raw === 'string' && e.__raw.trim() && !e.__raw.trim().startsWith('<')) mensaje = e.__raw.trim().slice(0, 180);
      else mensaje = `Ocurrió un error inesperado (HTTP ${res.status}).`;
    }

    throw new Error(mensaje);
  }

  const okBody = await res.text().catch(() => '');
  try { return okBody ? JSON.parse(okBody) : ({} as T); } catch { return ({} as T); }
}

export const accesosApi = {
  listar: () => request<AccesosPanel>('/api/accesos'),
};

export const authApi = {
  login: (email: string, password: string) =>
    request('/api/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request('/api/logout', { method: 'POST' }),
  user: () => request('/api/user'),
  forgotPassword: (email: string) =>
    request('/api/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  resetPassword: (data: {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) =>
    request('/api/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  changePassword: (data: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) =>
    request('/api/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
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

export interface DocumentoEstudiante {
  id_documento_estudiante?: number;
  id_estudiante: number;
  id_modulo?: number;
  id_documento: number;
  ruta_archivo?: string;
  nombre_original?: string;
  estado: string;
  observaciones?: string;
  creado_en?: string;
  archivo_url?: string;
  documento?: Documento;
  modulo?: Modulo;
}

export interface DataDocumentos {
  estudiante: Estudiante;
  modulos: Modulo[];
  catalogo: Documento[];
  documentos: DocumentoEstudiante[];
}

export interface EstudianteConModulos extends Estudiante {
  modulos?: Modulo[];
  programa?: { id_programa: number; nombre: string; codigo?: string } | null;
  plan?: { id_plan: number; nombre: string } | null;
  modulo_actual?: { id_modulo: number; numero_modulo: number; nombre_modulo: string } | null;
  estado_practica?: 'en_practicas' | 'completado' | 'sin_practicas' | 'con_registro' | string;
  estado_practica_detalle?: { estado_carpeta?: string; modulo?: string | null } | null;
}

export const documentoEstudianteApi = {
  misDocumentos: () => request<DataDocumentos>('/api/documentos-estudiante/mis-documentos'),
  listaEstudiantes: (buscar?: string) =>
    request<EstudianteConModulos[]>(
      `/api/documentos-estudiante/estudiantes${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`
    ),
  expediente: (estudianteId: number) =>
    request<DataDocumentos>(`/api/documentos-estudiante/expediente/${estudianteId}`),
  asegurarEntregas: (estudianteId: number) =>
    request<DataDocumentos>(`/api/documentos-estudiante/expediente/${estudianteId}/asegurar`, {
      method: 'POST',
    }),
  subir: (data: FormData) =>
    request(`/api/documentos-estudiante/upload`, {
      method: 'POST',
      body: data,
    }),
  eliminar: (id: number) =>
    request(`/api/documentos-estudiante/${id}/eliminar`, { method: 'POST' }),
  evaluar: (id: number, data: any) =>
    request(`/api/documentos-estudiante/${id}/evaluar`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

// ==========================================
// NUEVO MODELO MODULAR EFSRT & LÍNEA DE TIEMPO
// ==========================================

export interface LineaPractica {
  id_linea: number;
  id_modulo: number;
  nombre_linea: string;
  descripcion?: string;
  estado: string;
}

export interface ModuloFormativo {
  id_modulo: number;
  id_plan: number;
  numero_modulo: number;
  nombre_modulo: string;
  horas_requeridas: number;
  creditos: number;
  semestres_referenciales: string;
  estado: string;
  lineas?: LineaPractica[];
}

export interface PeriodoAcademico {
  id_periodo: number;
  codigo: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  activo: boolean;
}

export interface RequisitoEtapa {
  id_requisito: number;
  etapa: 'inicio' | 'proceso' | 'culminacion';
  titulo: string;
  descripcion?: string;
  obligatorio: boolean;
  formato_permitido: string;
  plantilla_url?: string;
  orden: number;
  estado: string;
}

export interface EntregaRequisito {
  id_entrega: number;
  id_carpeta: number;
  id_requisito: number;
  ruta_archivo?: string;
  nombre_original?: string;
  estado: 'pendiente' | 'entregado' | 'revisado' | 'observado' | 'aprobado';
  observaciones?: string;
  archivo_url?: string;
  requisito?: RequisitoEtapa;
  evaluador?: { name: string; email: string };
  fecha_evaluacion?: string;
}

export interface SupervisionPractica {
  id_supervision: number;
  id_carpeta: number;
  user_id?: number;
  fecha_visita?: string;
  responsable_empresa?: string;
  cargo_responsable?: string;
  observaciones?: string;
  ruta_ficha?: string;
  nombre_ficha?: string;
  ficha_url?: string;
  ruta_foto?: string;
  nombre_foto?: string;
  foto_url?: string;
  supervisor?: { name: string; email: string };
  created_at?: string;
}

export interface CarpetaPractica {
  id_carpeta: number;
  id_estudiante: number;
  id_modulo: number;
  id_linea?: number;
  id_periodo?: number;
  id_supervisor?: number;
  id_empresa?: number;
  nro_comprobante_carpeta?: string;
  ruta_comprobante?: string;
  comprobante_url?: string;
  estado_carpeta:
    | 'solicitada'
    | 'en_tramite'
    | 'aprobada_para_iniciar'
    | 'en_curso'
    | 'culminada'
    | 'aprobada'
    | 'observada'
    | 'desaprobada';
  es_regularizacion?: boolean;
  observaciones_solicitud?: string;
  fecha_solicitud?: string;
  fecha_inicio?: string;
  fecha_fin?: string;
  horario_practicas?: string;
  horas_planificadas: number;
  horas_validadas: number;
  nota_final?: number;
  acta_observaciones?: string;
  modulo?: ModuloFormativo;
  linea?: LineaPractica;
  empresa?: Empresa;
  periodo?: { id_periodo: number; codigo: string };
  supervisor?: { name: string; email: string };
  entregas?: EntregaRequisito[];
  supervisiones?: SupervisionPractica[];
}

export interface EtapaLineaTiempo {
  modulo: ModuloFormativo;
  estado_etapa:
    | 'bloqueado'
    | 'disponible_para_iniciar'
    | 'solicitada'
    | 'en_tramite'
    | 'aprobada_para_iniciar'
    | 'en_curso'
    | 'culminada'
    | 'aprobada'
    | 'observada'
    | 'desaprobada';
  mensaje_bloqueo?: string;
  carpeta?: CarpetaPractica | null;
  supervisor_asignado?: { id: number; name: string; email: string } | null;
  total_requisitos: number;
  entregas_subidas: number;
  entregas_aprobadas: number;
}

export interface DataLineaTiempo {
  estudiante: Estudiante & {
    programa?: { nombre: string; codigo: string };
    plan?: { nombre: string; anio_vigencia: string };
  };
  periodo_actual: PeriodoAcademico;
  linea_tiempo: EtapaLineaTiempo[];
  requisitos_catalogo: RequisitoEtapa[];
}

export interface CarpetaGestion {
  id_carpeta: number;
  id_estudiante: number;
  id_modulo: number;
  id_empresa?: number | null;
  estado_carpeta: string;
  horas_planificadas?: number;
  horas_validadas?: number;
  estudiante?: { id_estudiante: number; codigo_estudiante?: string; nombres: string; apellidos: string; dni?: string };
  modulo?: ModuloFormativo;
  linea?: LineaPractica;
  empresa?: Empresa;
  periodo?: PeriodoAcademico;
}

export interface EstadisticasEfsrt {
  resumen: {
    total_alumnos: number;
    alumnos_en_practicas: number;
    alumnos_completados: number;
    alumnos_sin_practicas: number;
  };
  por_programa?: Array<{
    id_programa: number | null;
    programa: string;
    alumnos_en_practicas: number;
    alumnos_aprobados: number;
    alumnos_con_carpeta: number;
    modulos: Array<{
      id_modulo: number;
      id_programa?: number | null;
      programa?: string | null;
      numero_modulo: number;
      nombre_modulo: string;
      horas_requeridas: number;
      creditos: number;
      alumnos_en_practicas: number;
      alumnos_aprobados: number;
      alumnos_total: number;
    }>;
  }>;
  por_modulo: Array<{
    id_modulo: number;
    id_programa?: number | null;
    programa?: string | null;
    numero_modulo: number;
    nombre_modulo: string;
    horas_requeridas: number;
    creditos: number;
    alumnos_en_practicas: number;
    alumnos_aprobados: number;
    alumnos_total: number;
  }>;
  estudiantes: Array<{
    id_estudiante: number;
    codigo_estudiante?: string;
    nombres: string;
    apellidos: string;
    dni?: string;
    programa?: string | null;
    estado_practica: 'en_practicas' | 'completado' | 'sin_practicas';
    carpetas: Array<{
      id_carpeta: number;
      id_modulo: number;
      modulo: string | null;
      estado_carpeta: string;
      empresa: string | null;
      horas_planificadas?: number;
      horas_validadas?: number;
    }>;
  }>;
  vista_supervisor?: boolean;
}

export const efsrtApi = {
  getLineaTiempo: (estudianteId?: number) =>
    request<DataLineaTiempo>(
      estudianteId ? `/api/efsrt/linea-tiempo/${estudianteId}` : '/api/efsrt/linea-tiempo'
    ),
  getEstructura: () => request<any[]>('/api/efsrt/estructura'),
  actualizarModulo: (idModulo: number, data: Partial<Pick<ModuloFormativo, 'nombre_modulo' | 'horas_requeridas' | 'creditos' | 'semestres_referenciales' | 'estado'>>) =>
    request<{ message: string; modulo: ModuloFormativo }>(`/api/efsrt/modulos-formativos/${idModulo}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  solicitarCarpeta: (data: FormData) =>
    request<{ message: string; carpeta: CarpetaPractica }>('/api/efsrt/carpetas/solicitar', {
      method: 'POST',
      body: data,
    }),
  subirRequisito: (idCarpeta: number, idRequisito: number, file: File) => {
    const fd = new FormData();
    fd.append('archivo', file);
    return request<{ message: string; entrega: EntregaRequisito }>(
      `/api/efsrt/carpetas/${idCarpeta}/requisitos/${idRequisito}/subir`,
      { method: 'POST', body: fd }
    );
  },
  evaluarEntrega: (idEntrega: number, data: { estado: string; observaciones?: string }) =>
    request<{ message: string; entrega: EntregaRequisito }>(
      `/api/efsrt/entregas/${idEntrega}/evaluar`,
      { method: 'POST', body: JSON.stringify(data) }
    ),
  cerrarCarpeta: (idCarpeta: number, data: {
    estado_carpeta: string;
    nota_final?: number;
    horas_validadas?: number;
    acta_observaciones?: string;
  }) =>
    request<{ message: string; carpeta: CarpetaPractica }>(
      `/api/efsrt/carpetas/${idCarpeta}/cerrar`,
      { method: 'POST', body: JSON.stringify(data) }
    ),
  registrarSupervision: (idCarpeta: number, formData: FormData) =>
    request<{ message: string; supervision: SupervisionPractica }>(
      `/api/efsrt/carpetas/${idCarpeta}/supervision`,
      { method: 'POST', body: formData }
    ),
  actualizarDatosPracticas: (idCarpeta: number, data: { fecha_inicio?: string; fecha_fin?: string; horario_practicas?: string; horas_planificadas?: number }) =>
    request<{ message: string; carpeta: CarpetaPractica }>(
      `/api/efsrt/carpetas/${idCarpeta}/datos-practicas`,
      { method: 'PUT', body: JSON.stringify(data) }
    ),
  asignarEmpresaACarpeta: (idCarpeta: number, idEmpresa: number | null) =>
    request<{ message: string; carpeta: CarpetaGestion }>(`/api/efsrt/carpetas/${idCarpeta}/empresa`, {
      method: 'PUT',
      body: JSON.stringify({ id_empresa: idEmpresa }),
    }),
  listarCarpetasGestion: (filtros?: { id_empresa?: number; id_estudiante?: number; id_modulo?: number }) => {
    const params = new URLSearchParams();
    if (filtros?.id_empresa) params.append('id_empresa', String(filtros.id_empresa));
    if (filtros?.id_estudiante) params.append('id_estudiante', String(filtros.id_estudiante));
    if (filtros?.id_modulo) params.append('id_modulo', String(filtros.id_modulo));
    const qs = params.toString();
    return request<CarpetaGestion[]>(`/api/efsrt/carpetas-gestion${qs ? `?${qs}` : ''}`);
  },
  avisos: () => request<any>('/api/efsrt/avisos'),
  estadisticas: () => request<EstadisticasEfsrt>('/api/efsrt/estadisticas'),
  listarEmpresas: (soloConvenio?: boolean, buscar?: string) => {
    const params = new URLSearchParams();
    if (soloConvenio) params.append('solo_convenio', '1');
    if (buscar) params.append('buscar', buscar);
    const qs = params.toString();
    return request<Empresa[]>(`/api/efsrt/empresas${qs ? `?${qs}` : ''}`);
  },
  actualizarConvenio: (idEmpresa: number, data: {
    tiene_convenio: boolean;
    estado_convenio: string;
    fecha_convenio_inicio?: string;
    fecha_convenio_fin?: string;
  }) =>
    request<{ message: string; empresa: Empresa }>(`/api/efsrt/empresas/${idEmpresa}/convenio`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  agregarLinea: (idModulo: number, data: { nombre_linea: string; descripcion?: string }) =>
    request<{ message: string; linea: LineaPractica }>(`/api/efsrt/modulos/${idModulo}/lineas`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  actualizarLinea: (idLinea: number, data: any) =>
    request<{ message: string; linea: LineaPractica }>(`/api/efsrt/lineas/${idLinea}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  eliminarLinea: (idLinea: number) =>
    request<{ message: string }>(`/api/efsrt/lineas/${idLinea}`, { method: 'DELETE' }),
  listarAsignaciones: (idPeriodo?: number) =>
    request<any[]>(`/api/efsrt/asignaciones${idPeriodo ? `?id_periodo=${idPeriodo}` : ''}`),
  asignarSupervisor: (data: { id_periodo: number; id_modulo: number; user_id: number }) =>
    request<{ message: string; asignacion: any }>('/api/efsrt/asignaciones', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  listarProgramas: () => request<any[]>('/api/efsrt/programas'),
  obtenerPrograma: (id: number) => request<any>(`/api/efsrt/programas/${id}`),
  crearPrograma: (data: any) => request<{ message: string; programa: any }>('/api/efsrt/programas', { method: 'POST', body: JSON.stringify(data) }),
  actualizarPrograma: (id: number, data: any) => request<{ message: string; programa: any }>(`/api/efsrt/programas/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  agregarModuloPrograma: (id: number, data: any) => request<{ message: string; modulo: any; programa: any }>(`/api/efsrt/programas/${id}/modulos`, { method: 'POST', body: JSON.stringify(data) }),
};
