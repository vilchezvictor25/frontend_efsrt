'use client';

import { useEffect, useState } from 'react';
import {
  CarpetaPractica,
  DataLineaTiempo,
  Empresa,
  EntregaRequisito,
  EtapaLineaTiempo,
  LineaPractica,
  ModuloFormativo,
  efsrtApi,
} from '@/lib/api';

interface Props {
  data: DataLineaTiempo;
  mode: 'estudiante' | 'supervisor' | 'admin';
  empresas: Empresa[];
  onRecargar: () => Promise<void>;
}

export default function LineaTiempoView({ data, mode, empresas, onRecargar }: Props) {
  const { estudiante, linea_tiempo, periodo_actual } = data;

  const [moduloSeleccionado, setModuloSeleccionado] = useState<number>(
    linea_tiempo.find((et) => et.estado_etapa !== 'bloqueado')?.modulo.id_modulo ??
      linea_tiempo[0]?.modulo.id_modulo ?? 1
  );

  // Estados para modal de apertura
  const [modalApertura, setModalApertura] = useState<ModuloFormativo | null>(null);
  const [lineaId, setLineaId] = useState<number>(0);
  const [nroBoleta, setNroBoleta] = useState('');
  const [archivoBoleta, setArchivoBoleta] = useState<File | null>(null);
  const [solFechaInicio, setSolFechaInicio] = useState('');
  const [solFechaFin, setSolFechaFin] = useState('');
  const [solHorario, setSolHorario] = useState('');
  const [empresaId, setEmpresaId] = useState<number | ''>('');
  const [nuevaEmpresa, setNuevaEmpresa] = useState(false);
  const [empresaRuc, setEmpresaRuc] = useState('');
  const [empresaRazon, setEmpresaRazon] = useState('');
  const [empresaDireccion, setEmpresaDireccion] = useState('');
  const [empresaContacto, setEmpresaContacto] = useState('');
  const [empresaTelefono, setEmpresaTelefono] = useState('');
  const [guardandoSolicitud, setGuardandoSolicitud] = useState(false);
  const [errorSolicitud, setErrorSolicitud] = useState('');

  // Estados para subida de requisitos
  const [subiendoRequisito, setSubiendoRequisito] = useState<number | null>(null);
  const [errorSubida, setErrorSubida] = useState('');

  // Estados para evaluación de supervisores
  const [evaluandoEntrega, setEvaluandoEntrega] = useState<EntregaRequisito | null>(null);
  const [estadoEvaluacion, setEstadoEvaluacion] = useState<'aprobado' | 'observado'>('aprobado');
  const [obsEvaluacion, setObsEvaluacion] = useState('');
  const [guardandoEval, setGuardandoEval] = useState(false);

  // Estados para cierre final de carpeta
  const [cerrandoCarpeta, setCerrandoCarpeta] = useState<CarpetaPractica | null>(null);
  const [notaFinal, setNotaFinal] = useState<number>(18);
  const [horasValidadas, setHorasValidadas] = useState<number>(240);
  const [estadoFinal, setEstadoFinal] = useState<string>('aprobada');
  const [actaObservaciones, setActaObservaciones] = useState<string>('');
  const [guardandoCierre, setGuardandoCierre] = useState(false);

  // Monitoreo y supervisión (visita al centro laboral)
  const [mostrarFormSupervision, setMostrarFormSupervision] = useState(false);
  const [fechaVisita, setFechaVisita] = useState('');
  const [responsableEmpresa, setResponsableEmpresa] = useState('');
  const [cargoResponsable, setCargoResponsable] = useState('');
  const [obsSupervision, setObsSupervision] = useState('');
  const [archivoFichaSup, setArchivoFichaSup] = useState<File | null>(null);
  const [archivoFotoSup, setArchivoFotoSup] = useState<File | null>(null);
  const [guardandoSupervision, setGuardandoSupervision] = useState(false);
  const [errorSupervision, setErrorSupervision] = useState('');

  // Datos de prácticas (inicio, fin, horario) para planificación de visitas
  const [editandoDatosPracticas, setEditandoDatosPracticas] = useState(false);
  const [dpFechaInicio, setDpFechaInicio] = useState('');
  const [dpFechaFin, setDpFechaFin] = useState('');
  const [dpHorario, setDpHorario] = useState('');
  const [guardandoDatosPracticas, setGuardandoDatosPracticas] = useState(false);
  const [errorDatosPracticas, setErrorDatosPracticas] = useState('');

  const etapaActual = linea_tiempo.find((et) => et.modulo.id_modulo === moduloSeleccionado);
  const carpetaActiva = etapaActual?.carpeta;

  const abrirModalApertura = (modulo: ModuloFormativo) => {
    setModalApertura(modulo);
    setLineaId(modulo.lineas?.[0]?.id_linea ?? 0);
    setNroBoleta('');
    setArchivoBoleta(null);
    setSolFechaInicio('');
    setSolFechaFin('');
    setSolHorario('');
    setEmpresaId(empresas[0]?.id_empresa ?? '');
    setNuevaEmpresa(false);
    setErrorSolicitud('');
  };

  const handleRegistrarSupervision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!carpetaActiva) return;
    if (!archivoFichaSup || !archivoFotoSup) {
      setErrorSupervision('Adjunta la ficha de monitoreo/supervisión y la foto con el alumno (de ser posible con el empresario/responsable).');
      return;
    }
    try {
      setGuardandoSupervision(true);
      setErrorSupervision('');
      const fd = new FormData();
      if (fechaVisita) fd.append('fecha_visita', fechaVisita);
      if (responsableEmpresa.trim()) fd.append('responsable_empresa', responsableEmpresa.trim());
      if (cargoResponsable.trim()) fd.append('cargo_responsable', cargoResponsable.trim());
      if (obsSupervision.trim()) fd.append('observaciones', obsSupervision.trim());
      fd.append('archivo_ficha', archivoFichaSup);
      fd.append('archivo_foto', archivoFotoSup);
      await efsrtApi.registrarSupervision(carpetaActiva.id_carpeta, fd);
      setMostrarFormSupervision(false);
      setFechaVisita(''); setResponsableEmpresa(''); setCargoResponsable(''); setObsSupervision('');
      setArchivoFichaSup(null); setArchivoFotoSup(null);
      await onRecargar();
    } catch (err: any) {
      setErrorSupervision(err.message || 'Error al registrar la supervisión.');
    } finally {
      setGuardandoSupervision(false);
    }
  };

  useEffect(() => {
    setEditandoDatosPracticas(false);
    setErrorDatosPracticas('');
    const c: any = carpetaActiva;
    setDpFechaInicio(c?.fecha_inicio ? String(c.fecha_inicio).slice(0, 10) : '');
    setDpFechaFin(c?.fecha_fin ? String(c.fecha_fin).slice(0, 10) : '');
    setDpHorario(c?.horario_practicas || '');
  }, [carpetaActiva?.id_carpeta]);

  const handleGuardarDatosPracticas = async () => {
    if (!carpetaActiva) return;
    try {
      setGuardandoDatosPracticas(true);
      setErrorDatosPracticas('');
      await efsrtApi.actualizarDatosPracticas(carpetaActiva.id_carpeta, {
        fecha_inicio: dpFechaInicio || undefined,
        fecha_fin: dpFechaFin || undefined,
        horario_practicas: dpHorario,
      });
      setEditandoDatosPracticas(false);
      await onRecargar();
    } catch (err: any) {
      setErrorDatosPracticas(err.message || 'Error al actualizar los datos de prácticas.');
    } finally {
      setGuardandoDatosPracticas(false);
    }
  };

  const handleEnviarSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalApertura || !lineaId || !nroBoleta.trim()) {
      setErrorSolicitud('Por favor completa todos los campos requeridos.');
      return;
    }

    try {
      setGuardandoSolicitud(true);
      setErrorSolicitud('');

      const fd = new FormData();
      fd.append('id_modulo', String(modalApertura.id_modulo));
      fd.append('id_linea', String(lineaId));
      fd.append('nro_comprobante_carpeta', nroBoleta.trim());
      if (solFechaInicio) fd.append('fecha_inicio', solFechaInicio);
      if (solFechaFin) fd.append('fecha_fin', solFechaFin);
      if (solHorario.trim()) fd.append('horario_practicas', solHorario.trim());

      if (archivoBoleta) {
        const errBoleta = validarArchivoSubida(archivoBoleta);
        if (errBoleta) {
          setErrorSolicitud(errBoleta);
          setGuardandoSolicitud(false);
          return;
        }
        fd.append('archivo_comprobante', archivoBoleta);
      }

      if (nuevaEmpresa) {
        if (!empresaRazon.trim()) {
          setErrorSolicitud('Ingresa la Razón Social de la empresa.');
          setGuardandoSolicitud(false);
          return;
        }
        fd.append('empresa_nueva[ruc]', empresaRuc.trim());
        fd.append('empresa_nueva[razon_social]', empresaRazon.trim());
        fd.append('empresa_nueva[direccion]', empresaDireccion.trim());
        fd.append('empresa_nueva[contacto_nombre]', empresaContacto.trim());
        fd.append('empresa_nueva[contacto_telefono]', empresaTelefono.trim());
      } else if (empresaId) {
        fd.append('id_empresa', String(empresaId));
      }

      await efsrtApi.solicitarCarpeta(fd);
      setModalApertura(null);
      await onRecargar();
    } catch (err: any) {
      setErrorSolicitud(err.message || 'Error al enviar la solicitud.');
    } finally {
      setGuardandoSolicitud(false);
    }
  };

  const validarArchivoSubida = (file: File): string | null => {
    const permitidos = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx'];
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!permitidos.includes(ext)) {
      return 'Formato no permitido. Solo se aceptan archivos PDF, JPG, JPEG, PNG, DOC y DOCX.';
    }
    if (file.size > 50 * 1024 * 1024) {
      return 'El archivo supera el tamaño máximo permitido (hasta 50 MB, según configuración del servidor).';
    }
    return null;
  };

  const handleSubirArchivoRequisito = async (idRequisito: number, file: File) => {
    if (!carpetaActiva) return;
    const errArchivo = validarArchivoSubida(file);
    if (errArchivo) {
      setErrorSubida(errArchivo);
      return;
    }
    try {
      setSubiendoRequisito(idRequisito);
      setErrorSubida('');
      await efsrtApi.subirRequisito(carpetaActiva.id_carpeta, idRequisito, file);
      await onRecargar();
    } catch (err: any) {
      setErrorSubida(err.message || 'Error al subir documento.');
    } finally {
      setSubiendoRequisito(null);
    }
  };

  const handleGuardarEvaluacion = async () => {
    if (!evaluandoEntrega) return;
    try {
      setGuardandoEval(true);
      await efsrtApi.evaluarEntrega(evaluandoEntrega.id_entrega, {
        estado: estadoEvaluacion,
        observaciones: obsEvaluacion,
      });
      setEvaluandoEntrega(null);
      await onRecargar();
    } catch (err: any) {
      alert(err.message || 'Error al evaluar');
    } finally {
      setGuardandoEval(false);
    }
  };

  const handleGuardarCierreCarpeta = async () => {
    if (!cerrandoCarpeta) return;
    try {
      setGuardandoCierre(true);
      await efsrtApi.cerrarCarpeta(cerrandoCarpeta.id_carpeta, {
        estado_carpeta: estadoFinal,
        nota_final: notaFinal,
        horas_validadas: horasValidadas,
        acta_observaciones: actaObservaciones,
      });
      setCerrandoCarpeta(null);
      await onRecargar();
    } catch (err: any) {
      alert(err.message || 'Error al calificar y cerrar la carpeta.');
    } finally {
      setGuardandoCierre(false);
    }
  };

  const labelEstadoPractica = (estado?: string | null) => {
    switch (estado) {
      case 'aprobada': return 'Aprobado';
      case 'en_curso': return 'En proceso';
      case 'solicitada':
      case 'en_tramite':
      case 'aprobada_para_iniciar': return 'No inició (en trámite)';
      case 'culminada': return 'Culminado (en revisión por supervisor)';
      case 'observada': return 'Observado (requiere corrección)';
      case 'desaprobada': return 'Desaprobado';
      case 'retiro': return 'Retiro';
      case 'disponible_para_iniciar': return 'Disponible para iniciar';
      case 'bloqueado': return 'Bloqueado (prerrequisito)';
      default: return estado ? estado.replace(/_/g, ' ') : 'Sin estado';
    }
  };

  const renderBadgeEstado = (estado: string) => {
    switch (estado) {
      case 'aprobada':
        return <span className="badge badge-active">✓ Aprobado</span>;
      case 'en_curso':
        return <span className="badge badge-warning">● En proceso</span>;
      case 'aprobada_para_iniciar':
        return <span className="badge badge-info">Aprobado para iniciar</span>;
      case 'solicitada':
      case 'en_tramite':
        return <span className="badge badge-warning">⏳ No inició / En trámite</span>;
      case 'culminada':
        return <span className="badge badge-info">📋 Culminado (revisión por supervisor)</span>;
      case 'observada':
        return <span className="badge badge-inactive">⚠ Observado (corrección)</span>;
      case 'desaprobada':
        return <span className="badge badge-inactive">✕ Desaprobado</span>;
      case 'retiro':
        return <span className="badge badge-inactive">Retiro</span>;
      case 'disponible_para_iniciar':
        return <span className="badge badge-active">★ Disponible para iniciar</span>;
      case 'bloqueado':
      default:
        return <span className="badge badge-inactive">🔒 Bloqueado (prerrequisito)</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* 1. Header con información del estudiante y programa */}
      <div className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ fontSize: '1.43rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              {estudiante.nombres} {estudiante.apellidos}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '1.01rem', marginTop: '.25rem' }}>
              Código: <strong>{estudiante.codigo_estudiante}</strong> · DNI: <strong>{estudiante.dni || 'Sin DNI'}</strong> · Semestre Actual: <strong>Semestre {estudiante.semestre_actual ?? 1}</strong>
            </div>
            <div style={{ color: 'var(--accent-light)', fontSize: '.95rem', marginTop: '.25rem' }}>
              Programa de Estudios: <strong>{estudiante.programa?.nombre || 'Programa de estudios'}</strong> ({estudiante.plan?.nombre || 'Malla Modular'})
            </div>
          </div>
          {periodo_actual && (
            <div style={{ textAlign: 'right' }}>
              <span className="badge badge-active" style={{ fontSize: '.95rem', padding: '.4rem .8rem' }}>
                Periodo Lectivo: {periodo_actual.codigo}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 2. Barra de Línea de Tiempo Visual (Progreso de los 3 Módulos) */}
      <div className="card">
        <h2 style={{ fontSize: '1.21rem', fontWeight: 700, marginBottom: '1.25rem' }}>
          Línea de Tiempo de Prácticas EFSRT (3 Módulos Formativos)
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          {linea_tiempo.map((etapa) => {
            const esSeleccionado = etapa.modulo.id_modulo === moduloSeleccionado;
            const esBloqueado = etapa.estado_etapa === 'bloqueado';

            return (
              <div
                key={etapa.modulo.id_modulo}
                onClick={() => setModuloSeleccionado(etapa.modulo.id_modulo)}
                style={{
                  background: esSeleccionado ? 'var(--bg-card-solid)' : 'var(--c-surface-2)',
                  border: esSeleccionado ? '2px solid var(--accent)' : '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '1.25rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  opacity: esBloqueado ? 0.65 : 1,
                  position: 'relative',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.75rem' }}>
                  <span style={{ fontSize: '.9rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent-light)' }}>
                    Módulo {etapa.modulo.numero_modulo} ({etapa.modulo.semestres_referenciales})
                  </span>
                  {renderBadgeEstado(etapa.estado_etapa)}
                </div>

                <div style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '.5rem', minHeight: '44px' }}>
                  {etapa.modulo.nombre_modulo}
                </div>

                <div style={{ fontSize: '.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  Horas requeridas: <strong>{etapa.modulo.horas_requeridas} hrs</strong>
                  {etapa.carpeta?.horas_validadas ? ` · Validadas: ${etapa.carpeta.horas_validadas} hrs` : ''}
                </div>

                {etapa.carpeta?.linea && (
                  <div style={{ fontSize: '.9rem', marginBottom: '.5rem' }}>
                    Línea: <strong style={{ color: 'var(--text-primary)' }}>{etapa.carpeta.linea.nombre_linea}</strong>
                  </div>
                )}

                {etapa.carpeta?.empresa && (
                  <div style={{ fontSize: '.9rem', marginBottom: '.5rem' }}>
                    Empresa: <strong>{etapa.carpeta.empresa.razon_social}</strong>
                    {etapa.carpeta.empresa.tiene_convenio && (
                      <span className="badge badge-active" style={{ marginLeft: '.4rem', fontSize: '.82rem' }}>Convenio</span>
                    )}
                  </div>
                )}

                {etapa.carpeta?.nota_final !== null && etapa.carpeta?.nota_final !== undefined && (
                  <div style={{ fontSize: '1.01rem', fontWeight: 700, color: 'var(--success)' }}>
                    Nota Final: {etapa.carpeta.nota_final.toFixed(1)} / 20
                  </div>
                )}

                {etapa.mensaje_bloqueo && (
                  <div style={{ fontSize: '.87rem', color: 'var(--danger)', marginTop: '.5rem' }}>
                    ⛔ {etapa.mensaje_bloqueo}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Detalle del Módulo Seleccionado y Gestión de Carpeta */}
      {etapaActual && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
            <div>
              <div style={{ fontSize: '1.32rem', fontWeight: 800 }}>
                Módulo {etapaActual.modulo.numero_modulo}: {etapaActual.modulo.nombre_modulo}
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '.95rem', marginTop: '.25rem' }}>
                Supervisor Asignado: <strong>{etapaActual.supervisor_asignado?.name || 'Aún por asignar'}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
              {mode === 'estudiante' && etapaActual.estado_etapa === 'disponible_para_iniciar' && (
                <button className="btn btn-primary" onClick={() => abrirModalApertura(etapaActual.modulo)}>
                  📄 Comprar Carpeta y Solicitar Prácticas
                </button>
              )}

              {mode === 'admin' && etapaActual.carpeta && etapaActual.carpeta.estado_carpeta !== 'aprobada' && (
                etapaActual.total_requisitos > 0 && etapaActual.entregas_aprobadas < etapaActual.total_requisitos ? (
                  <div className="alert alert-info" style={{ margin: 0, padding: '.55rem .75rem', fontSize: '.94rem', maxWidth: 420 }}>
                    Requiere revisión del supervisor: deben aprobarse todos los documentos ({etapaActual.entregas_aprobadas}/{etapaActual.total_requisitos}) antes del cierre final.
                  </div>
                ) : (
                  <button
                    className="btn btn-primary"
                    onClick={() => {
                      setCerrandoCarpeta(etapaActual.carpeta!);
                      setNotaFinal(etapaActual.carpeta!.nota_final || 18);
                      setHorasValidadas(etapaActual.carpeta!.horas_validadas || 240);
                      setEstadoFinal('aprobada');
                    }}
                  >
                    🎓 Cierre final (administrador/responsable)
                  </button>
                )
              )}
              {mode === 'supervisor' && etapaActual.carpeta && etapaActual.carpeta.estado_carpeta !== 'aprobada' && (
                <span className="badge badge-info" style={{ padding: '.45rem .7rem' }}>
                  Revisión de documentos a cargo del supervisor. El cierre final lo realiza el administrador/responsable.
                </span>
              )}
            </div>
          </div>

          {errorSubida && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{errorSubida}</div>}

          {/* Si está bloqueado por el pre-requisito */}
          {etapaActual.estado_etapa === 'bloqueado' && (
            <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '1.65rem' }}>🔒</span>
              <div>
                <strong>Módulo Bloqueado por Secuencialidad Académica:</strong>
                <p style={{ margin: 0, fontSize: '1.01rem' }}>{etapaActual.mensaje_bloqueo}</p>
              </div>
            </div>
          )}

          {/* Si está disponible para iniciar pero aún no ha registrado */}
          {etapaActual.estado_etapa === 'disponible_para_iniciar' && (
            <div className="card" style={{ background: 'var(--c-blue-soft)', textAlign: 'center', padding: '2.5rem 1rem', borderColor: 'var(--c-blue-soft-border)' }}>
              <div style={{ fontSize: '2.75rem', marginBottom: '1rem' }}>📑</div>
              <h3 style={{ fontSize: '1.32rem', marginBottom: '.5rem' }}>Listo para Iniciar Prácticas de este Módulo</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto 1.5rem auto' }}>
                Para comenzar, debes registrar la compra de tu Carpeta de EFSRT en caja y completar la solicitud indicando la línea de práctica y la empresa donde te desempeñarás.
              </p>
              {mode === 'estudiante' ? (
                <button className="btn btn-primary" onClick={() => abrirModalApertura(etapaActual.modulo)}>
                  Aperturar Carpeta de Prácticas
                </button>
              ) : (
                <span className="badge badge-warning">El estudiante aún no ha iniciado el trámite</span>
              )}
            </div>
          )}

          {/* Si ya cuenta con carpeta activa: mostrar requisitos por etapa */}
          {carpetaActiva && (
            <div>
              {carpetaActiva.nro_comprobante_carpeta && (
                <div style={{ background: 'var(--c-surface-2)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '.5rem', border: '1px solid var(--border)' }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>Boleta de Carpeta:</span>
                    <strong style={{ marginLeft: '.4rem' }}>{carpetaActiva.nro_comprobante_carpeta}</strong>
                    {carpetaActiva.comprobante_url && (
                      <a href={carpetaActiva.comprobante_url} target="_blank" rel="noopener noreferrer" style={{ marginLeft: '.75rem', color: 'var(--accent-light)', textDecoration: 'underline', fontSize: '.95rem' }}>
                        Ver Comprobante
                      </a>
                    )}
                  </div>
                  <div>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>Estado de prácticas:</span>
                    <span style={{ marginLeft: '.4rem' }}>{renderBadgeEstado(carpetaActiva.estado_carpeta)}</span>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem', marginTop: '.2rem' }}>
                      {labelEstadoPractica(carpetaActiva.estado_carpeta)}. Revisión de documentos: supervisor. Cierre final: administrador/responsable (tras aprobación total).
                    </div>
                    {(carpetaActiva as any)?.periodo?.codigo && (
                      <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem', marginTop: '.2rem' }}>
                        Periodo: <strong style={{ color: 'var(--text-primary)' }}>{(carpetaActiva as any).periodo.codigo}</strong>
                        {(carpetaActiva as any)?.supervisor?.name && <> · Supervisor asignado: <strong style={{ color: 'var(--text-primary)' }}>{(carpetaActiva as any).supervisor.name}</strong></>}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="alert" style={{ marginBottom: '1rem', background: 'var(--c-surface-2, rgba(0,0,0,.02))', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap', marginBottom: editandoDatosPracticas ? '.75rem' : 0 }}>
                  <div style={{ fontWeight: 700 }}>Datos de prácticas (planificación de visitas del supervisor)</div>
                  {(mode === 'admin' || mode === 'supervisor') && !editandoDatosPracticas && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditandoDatosPracticas(true); setErrorDatosPracticas(''); }}>Editar</button>
                  )}
                </div>
                {!editandoDatosPracticas ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '.5rem .75rem', fontSize: '.99rem', marginTop: '.35rem' }}>
                    <div><span style={{ color: 'var(--text-secondary)' }}>Inicio de prácticas:</span> <strong>{(carpetaActiva as any)?.fecha_inicio ? String((carpetaActiva as any).fecha_inicio).slice(0, 10) : '—'}</strong></div>
                    <div><span style={{ color: 'var(--text-secondary)' }}>Término de prácticas:</span> <strong>{(carpetaActiva as any)?.fecha_fin ? String((carpetaActiva as any).fecha_fin).slice(0, 10) : '—'}</strong></div>
                    <div style={{ gridColumn: '1 / -1' }}><span style={{ color: 'var(--text-secondary)' }}>Horario (días y horas):</span> <strong>{(carpetaActiva as any)?.horario_practicas || '—'}</strong></div>
                  </div>
                ) : (
                  <div>
                    {errorDatosPracticas && <div className="alert alert-error" style={{ marginBottom: '.5rem' }}>{errorDatosPracticas}</div>}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '.75rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Fecha de inicio</label>
                        <input type="date" className="form-input" value={dpFechaInicio} onChange={(e) => setDpFechaInicio(e.target.value)} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Fecha de término</label>
                        <input type="date" className="form-input" value={dpFechaFin} onChange={(e) => setDpFechaFin(e.target.value)} />
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: '.65rem', marginBottom: 0 }}>
                      <label className="form-label">Horario de prácticas (días y horas)</label>
                      <input type="text" className="form-input" value={dpHorario} onChange={(e) => setDpHorario(e.target.value)} placeholder="Ej. Lunes a Viernes, 8:00 am - 1:00 pm" />
                    </div>
                    <div className="form-actions" style={{ marginTop: '.75rem' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={handleGuardarDatosPracticas} disabled={guardandoDatosPracticas}>{guardandoDatosPracticas ? 'Guardando...' : 'Guardar datos'}</button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditandoDatosPracticas(false); setErrorDatosPracticas(''); const c:any=carpetaActiva; setDpFechaInicio(c?.fecha_inicio?String(c.fecha_inicio).slice(0,10):''); setDpFechaFin(c?.fecha_fin?String(c.fecha_fin).slice(0,10):''); setDpHorario(c?.horario_practicas||''); }}>Cancelar</button>
                    </div>
                  </div>
                )}
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem' }}>
                Documentación y Requisitos por Etapas
              </h3>
              {(carpetaActiva as any)?.es_regularizacion && (
                <div className="alert alert-info" style={{ marginBottom: '.85rem', fontSize: '.99rem' }}>
                  <strong>Regularización de prácticas:</strong> no realizaste este módulo en el semestre correspondiente, por lo que se agregó el <strong>Informe de regularización de prácticas EFSRT</strong> como documento obligatorio adicional.
                </div>
              )}

              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Etapa</th>
                      <th>Requisito</th>
                      <th>Archivo Subido</th>
                      <th>Estado</th>
                      <th>Observaciones</th>
                      <th>Acción</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.requisitos_catalogo
                      .filter((req: any) => !req.solo_regularizacion || !!(carpetaActiva as any)?.es_regularizacion)
                      .map((req) => {
                      const entrega = carpetaActiva.entregas?.find((e) => e.id_requisito === req.id_requisito);
                      const hayArchivo = !!entrega?.ruta_archivo;
                      const esAprobado = entrega?.estado === 'aprobado';
                      const puedeSubir = mode === 'estudiante' && !esAprobado && carpetaActiva.estado_carpeta !== 'aprobada';

                      return (
                        <tr key={req.id_requisito}>
                          <td>
                            <span className="badge badge-outline" style={{ textTransform: 'capitalize' }}>
                              {req.etapa}
                            </span>
                          </td>
                          <td>
                            <strong>{req.titulo}</strong>
                            {req.descripcion && (
                              <div style={{ fontSize: '.87rem', color: 'var(--text-secondary)' }}>
                                {req.descripcion}
                              </div>
                            )}
                          </td>
                          <td>
                            {hayArchivo ? (
                              <a
                                href={entrega!.archivo_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                style={{ color: 'var(--accent-light)', textDecoration: 'underline' }}
                              >
                                {entrega!.nombre_original || 'Ver Documento'}
                              </a>
                            ) : (
                              <span style={{ color: 'var(--text-secondary)' }}>Pendiente</span>
                            )}
                          </td>
                          <td>
                            {entrega?.estado ? (
                              <span
                                className={`badge ${
                                  entrega.estado === 'aprobado'
                                    ? 'badge-active'
                                    : entrega.estado === 'observado'
                                    ? 'badge-inactive'
                                    : 'badge-warning'
                                }`}
                              >
                                {entrega.estado.toUpperCase()}
                              </span>
                            ) : (
                              <span style={{ color: 'var(--text-secondary)' }}>—</span>
                            )}
                          </td>
                          <td>
                            <span style={{ fontSize: '.9rem', color: entrega?.observaciones ? 'var(--danger)' : 'var(--text-secondary)' }}>
                              {entrega?.observaciones || 'Sin observaciones'}
                            </span>
                            {(mode === 'admin' || mode === 'supervisor') && (entrega as any)?.evaluador?.name && (
                              <div style={{ fontSize: '.88rem', color: 'var(--text-secondary)', marginTop: '.2rem' }}>
                                Revisado por: <strong style={{ color: 'var(--text-primary)' }}>{(entrega as any).evaluador.name}</strong>
                                {(entrega as any)?.fecha_evaluacion ? <> · {String((entrega as any).fecha_evaluacion).slice(0, 10)}</> : null}
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="actions">
                              {puedeSubir && (
                                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                                  {subiendoRequisito === req.id_requisito ? 'Subiendo...' : hayArchivo ? 'Reemplazar' : 'Subir'}
                                  <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                    style={{ display: 'none' }}
                                    disabled={subiendoRequisito !== null}
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      e.target.value = '';
                                      if (file) handleSubirArchivoRequisito(req.id_requisito, file);
                                    }}
                                  />
                                </label>
                              )}

                              {mode === 'supervisor' && hayArchivo && (
                                <button
                                  className="btn btn-outline btn-sm"
                                  onClick={() => {
                                    setEvaluandoEntrega(entrega!);
                                    setEstadoEvaluacion(entrega?.estado === 'observado' ? 'observado' : 'aprobado');
                                    setObsEvaluacion(entrega?.observaciones || '');
                                  }}
                                >
                                  Revisar (supervisor)
                                </button>
                              )}
                              {mode === 'admin' && hayArchivo && entrega && (
                                <span style={{ fontSize: '.9rem', color: 'var(--text-secondary)' }}>
                                  Revisión: supervisor
                                </span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '1.5rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap', marginBottom: '.75rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0 }}>Monitoreo y supervisión en el centro laboral</h3>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '.92rem', marginTop: '.15rem' }}>
                      Ficha de monitoreo y supervisión al estudiante + foto con el alumno realizando prácticas (de ser posible con el empresario/responsable).
                    </div>
                  </div>
                  {mode === 'supervisor' && (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => { setMostrarFormSupervision((v) => !v); setErrorSupervision(''); }}>
                      {mostrarFormSupervision ? 'Cancelar' : '+ Registrar visita'}
                    </button>
                  )}
                </div>

                {mode === 'supervisor' && mostrarFormSupervision && (
                  <form onSubmit={handleRegistrarSupervision} className="card" style={{ marginBottom: '1rem', background: 'var(--c-surface-2, rgba(0,0,0,.02))' }}>
                    {errorSupervision && <div className="alert alert-error" style={{ marginBottom: '.75rem' }}>{errorSupervision}</div>}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Fecha de visita</label>
                        <input type="date" className="form-input" value={fechaVisita} onChange={(e) => setFechaVisita(e.target.value)} />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Responsable/empresario (centro laboral)</label>
                        <input type="text" className="form-input" value={responsableEmpresa} onChange={(e) => setResponsableEmpresa(e.target.value)} placeholder="Nombre de quien atendió la visita" />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Cargo del responsable</label>
                        <input type="text" className="form-input" value={cargoResponsable} onChange={(e) => setCargoResponsable(e.target.value)} placeholder="Ej. Jefe de área / Empresario" />
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: '.75rem' }}>
                      <label className="form-label">Observaciones de la supervisión</label>
                      <textarea className="form-input" rows={2} value={obsSupervision} onChange={(e) => setObsSupervision(e.target.value)} placeholder="Observaciones, acuerdos, avances..." />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '.75rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Ficha de monitoreo y supervisión (PDF/DOC/imagen) *</label>
                        <input type="file" className="form-input" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => setArchivoFichaSup(e.target.files?.[0] || null)} required />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label">Foto con el alumno en prácticas (si es posible con el empresario) *</label>
                        <input type="file" className="form-input" accept=".jpg,.jpeg,.png,.webp,image/*" onChange={(e) => setArchivoFotoSup(e.target.files?.[0] || null)} required />
                      </div>
                    </div>
                    <div className="form-actions" style={{ marginTop: '.85rem' }}>
                      <button type="submit" className="btn btn-primary" disabled={guardandoSupervision}>{guardandoSupervision ? 'Guardando...' : 'Guardar ficha y foto'}</button>
                    </div>
                  </form>
                )}

                {Array.isArray((carpetaActiva as any).supervisiones) && (carpetaActiva as any).supervisiones.length > 0 ? (
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Fecha visita</th>
                          <th>Responsable (centro laboral)</th>
                          <th>Ficha de monitoreo</th>
                          <th>Foto</th>
                          <th>Registrado por</th>
                          <th>Observaciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(carpetaActiva as any).supervisiones.map((s: any) => (
                          <tr key={s.id_supervision}>
                            <td>{s.fecha_visita ? String(s.fecha_visita).slice(0, 10) : '—'}</td>
                            <td>
                              <div>{s.responsable_empresa || '—'}</div>
                              {s.cargo_responsable && <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>{s.cargo_responsable}</div>}
                            </td>
                            <td>{s.ficha_url ? <a href={s.ficha_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-light)', textDecoration: 'underline' }}>{s.nombre_ficha || 'Ver ficha'}</a> : '—'}</td>
                            <td>{s.foto_url ? <a href={s.foto_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-light)', textDecoration: 'underline' }}>Ver foto</a> : '—'}</td>
                            <td style={{ fontSize: '.94rem' }}>{s.supervisor?.name || '—'}</td>
                            <td style={{ fontSize: '.92rem', color: 'var(--text-secondary)' }}>{s.observaciones || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="empty" style={{ padding: '.85rem 0' }}>Aún no hay registros de monitoreo/supervisión para esta carpeta.</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL: APERTURA DE CARPETA Y SOLICITUD (ESTUDIANTE) */}
      {modalApertura && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h2>Apertura de Carpeta EFSRT - Módulo {modalApertura.numero_modulo}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.95rem', marginBottom: '1.25rem' }}>
              Completa los datos de pago y la solicitud para dar inicio formal a tus prácticas.
            </p>

            {errorSolicitud && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{errorSolicitud}</div>}

            <form onSubmit={handleEnviarSolicitud}>
              {/* Paso 1: Comprobante */}
              <div style={{ background: 'var(--c-surface-2)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '1.01rem', fontWeight: 700, marginBottom: '.5rem', color: 'var(--accent-light)' }}>
                  1. Comprobante de Compra de Carpeta EFSRT
                </h4>
                <div className="form-group">
                  <label className="form-label">N° Boleta / Recibo de Pago en Caja *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej. B001-000452"
                    value={nroBoleta}
                    onChange={(e) => setNroBoleta(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Adjuntar Boleta escaneada o foto (Opcional)</label>
                  <input
                    type="file"
                    className="form-input"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => setArchivoBoleta(e.target.files?.[0] || null)}
                  />
                </div>
              </div>

              {/* Paso 2: Línea de Práctica */}
              <div style={{ background: 'var(--c-surface-2)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '1.01rem', fontWeight: 700, marginBottom: '.5rem', color: 'var(--accent-light)' }}>
                  2. Selección de Línea de Práctica de EFSRT *
                </h4>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Elige la línea que desarrollarás en la empresa</label>
                  <select
                    className="form-input"
                    value={lineaId}
                    onChange={(e) => setLineaId(Number(e.target.value))}
                    required
                  >
                    <option value={0}>-- Selecciona una línea --</option>
                    {modalApertura.lineas?.map((l) => (
                      <option key={l.id_linea} value={l.id_linea}>
                        {l.nombre_linea}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Paso 3: Datos de prácticas */}
              <div style={{ background: 'var(--c-surface-2)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--border)' }}>
                <h4 style={{ fontSize: '1.01rem', fontWeight: 700, marginBottom: '.5rem', color: 'var(--accent-light)' }}>
                  3. Datos de prácticas (para planificación de visitas)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Fecha de inicio</label>
                    <input type="date" className="form-input" value={solFechaInicio} onChange={(e) => setSolFechaInicio(e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Fecha de término</label>
                    <input type="date" className="form-input" value={solFechaFin} onChange={(e) => setSolFechaFin(e.target.value)} />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: '.75rem', marginBottom: 0 }}>
                  <label className="form-label">Horario de prácticas (días y horas)</label>
                  <input type="text" className="form-input" value={solHorario} onChange={(e) => setSolHorario(e.target.value)} placeholder="Ej. Lunes a Viernes, 8:00 am - 1:00 pm" />
                  <div style={{ fontSize: '.9rem', color: 'var(--text-secondary)', marginTop: '.2rem' }}>Permite al supervisor saber qué día y hora puede realizar la visita.</div>
                </div>
              </div>

              {/* Paso 4: Empresa y Convenio */}
              <div style={{ background: 'var(--c-surface-2)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.5rem' }}>
                  <h4 style={{ fontSize: '1.01rem', fontWeight: 700, margin: 0, color: 'var(--accent-light)' }}>
                    4. Centro de Prácticas / Empresa
                  </h4>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setNuevaEmpresa(!nuevaEmpresa)}
                  >
                    {nuevaEmpresa ? 'Elegir empresa con convenio existente' : '+ Registrar nueva empresa'}
                  </button>
                </div>

                {!nuevaEmpresa ? (
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Empresas registradas</label>
                    <select
                      className="form-input"
                      value={empresaId}
                      onChange={(e) => setEmpresaId(e.target.value ? Number(e.target.value) : '')}
                    >
                      <option value="">-- Selecciona una empresa --</option>
                      {empresas.map((emp) => (
                        <option key={emp.id_empresa} value={emp.id_empresa}>
                          {emp.razon_social} {emp.tiene_convenio ? '★ (Con Convenio)' : '(Sin Convenio)'}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <div className="alert alert-info" style={{ fontSize: '.9rem', marginBottom: '.75rem' }}>
                      Si la empresa no cuenta con convenio, el Responsable de EFSRT podrá iniciar el trámite de convenio institucional.
                    </div>
                    <div className="form-group">
                      <label className="form-label">Razón Social *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Nombre de la empresa"
                        value={empresaRazon}
                        onChange={(e) => setEmpresaRazon(e.target.value)}
                        required={nuevaEmpresa}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">RUC</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="20XXXXXXXXX"
                          value={empresaRuc}
                          onChange={(e) => setEmpresaRuc(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Dirección</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Av. / Calle"
                          value={empresaDireccion}
                          onChange={(e) => setEmpresaDireccion(e.target.value)}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                      <div className="form-group">
                        <label className="form-label">Jefe Directo / Contacto</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Nombre y cargo"
                          value={empresaContacto}
                          onChange={(e) => setEmpresaContacto(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Teléfono de contacto</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Teléfono o Celular"
                          value={empresaTelefono}
                          onChange={(e) => setEmpresaTelefono(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="form-actions" style={{ marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" disabled={guardandoSolicitud}>
                  {guardandoSolicitud ? 'Registrando...' : 'Confirmar Apertura y Enviar Solicitud'}
                </button>
                <button type="button" className="btn btn-outline" onClick={() => setModalApertura(null)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: REVISIÓN DE ENTREGA (SUPERVISOR) */}
      {evaluandoEntrega && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '520px' }}>
            <h3>Revisión de documento (Supervisor)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.99rem', marginTop: '.25rem' }}>
              Requisito: <strong style={{ color: 'var(--text-primary)' }}>{evaluandoEntrega.requisito?.titulo}</strong>. La revisión la realiza el supervisor; el cierre final lo registra el administrador o responsable cuando todos los documentos estén aprobados.
            </p>
            <div style={{ marginTop: '1rem' }} className="form-group">
              <label className="form-label">Resultado de la revisión</label>
              <select
                className="form-input"
                value={estadoEvaluacion}
                onChange={(e) => setEstadoEvaluacion(e.target.value as any)}
              >
                <option value="aprobado">Aprobar documento</option>
                <option value="observado">Observar (requiere corrección del estudiante)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Observaciones o instrucciones</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Indica las observaciones para que el estudiante las corrija..."
                value={obsEvaluacion}
                onChange={(e) => setObsEvaluacion(e.target.value)}
              />
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleGuardarEvaluacion} disabled={guardandoEval}>
                {guardandoEval ? 'Guardando...' : 'Guardar revisión'}
              </button>
              <button className="btn btn-outline" onClick={() => setEvaluandoEntrega(null)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: CIERRE Y CALIFICACIÓN FINAL (ADMINISTRADOR / RESPONSABLE) */}
      {cerrandoCarpeta && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '540px' }}>
            <h3>Acta final de evaluación (Administrador/Responsable)</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.96rem' }}>
              Registra el cierre final después de que el supervisor haya aprobado todos los documentos obligatorios. Al aprobar, el estudiante podrá continuar con el siguiente módulo.
            </p>
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Estado de Cierre</label>
              <select
                className="form-input"
                value={estadoFinal}
                onChange={(e) => setEstadoFinal(e.target.value)}
              >
                <option value="aprobada">Aprobada (Convalida el Módulo)</option>
                <option value="observada">Observada</option>
                <option value="desaprobada">Desaprobada</option>
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
              <div className="form-group">
                <label className="form-label">Nota Final (0 a 20)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="20"
                  className="form-input"
                  value={notaFinal}
                  onChange={(e) => setNotaFinal(Number(e.target.value))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Horas Convalidadas</label>
                <input
                  type="number"
                  className="form-input"
                  value={horasValidadas}
                  onChange={(e) => setHorasValidadas(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Observaciones del Acta</label>
              <textarea
                className="form-textarea"
                rows={3}
                placeholder="Comentarios u observaciones finales del docente supervisor..."
                value={actaObservaciones}
                onChange={(e) => setActaObservaciones(e.target.value)}
              />
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" onClick={handleGuardarCierreCarpeta} disabled={guardandoCierre}>
                {guardandoCierre ? 'Guardando...' : 'Confirmar y Cerrar Carpeta'}
              </button>
              <button className="btn btn-outline" onClick={() => setCerrandoCarpeta(null)}>
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
