'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  DataLineaTiempo,
  Empresa,
  EstudianteConModulos,
  documentoEstudianteApi,
  efsrtApi,
} from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import LineaTiempoView from '@/components/efsrt/LineaTiempoView';

export default function DocumentosPage() {
  const { hasRole } = useAuth();
  const esSupervisor = hasRole('admin', 'supervisor', 'responsable_efsrt');
  const esEstudiante = hasRole('estudiante');

  const [lineaTiempoData, setLineaTiempoData] = useState<DataLineaTiempo | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [cargandoLinea, setCargandoLinea] = useState(true);

  const [estudiantes, setEstudiantes] = useState<EstudianteConModulos[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [buscando, setBuscando] = useState(false);
  const [buscar, setBuscar] = useState('');
  const [buscarDebounced, setBuscarDebounced] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const cargarLineaTiempo = useCallback(async () => {
    setCargandoLinea(true);
    try {
      const [lt, emps] = await Promise.all([
        efsrtApi.getLineaTiempo(),
        efsrtApi.listarEmpresas(),
      ]);
      setLineaTiempoData(lt);
      setEmpresas(emps);
      setError('');
    } catch (e: any) {
      setError(e.message || 'Error al cargar la línea de tiempo');
    } finally {
      setCargandoLinea(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setBuscarDebounced(buscar.trim()), 350);
    return () => clearTimeout(t);
  }, [buscar]);

  const cargarEstudiantes = useCallback(async (q: string, mode: 'initial' | 'search') => {
    if (mode === 'initial') setInitialLoading(true);
    else setBuscando(true);
    try {
      const d = await documentoEstudianteApi.listaEstudiantes(q || undefined);
      setEstudiantes(Array.isArray(d) ? d : []);
      setError('');
    } catch (e: any) {
      setError(e.message || 'Error al cargar estudiantes');
    } finally {
      setInitialLoading(false);
      setBuscando(false);
    }
  }, []);

  useEffect(() => {
    if (esEstudiante) cargarLineaTiempo();
  }, [esEstudiante, cargarLineaTiempo]);

  useEffect(() => {
    if (esSupervisor) {
      cargarEstudiantes(buscarDebounced, initialLoading ? 'initial' : 'search');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [esSupervisor, buscarDebounced]);

  if (esEstudiante) {
    if (cargandoLinea) return <div className="loading">Cargando línea de tiempo de prácticas...</div>;
    if (error && !lineaTiempoData) {
      return (
        <div>
          <div className="alert alert-error">{error}</div>
          <button className="btn btn-primary" onClick={cargarLineaTiempo}>Reintentar</button>
        </div>
      );
    }

    return (
      <div>
        <div className="page-header">
          <div>
            <h1>Línea de Tiempo de Prácticas EFSRT</h1>
            <span style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>
              Control y seguimiento de {lineaTiempoData?.linea_tiempo?.length ?? ''} módulos formativos
            </span>
          </div>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {lineaTiempoData && (
          <LineaTiempoView
            data={lineaTiempoData}
            mode="estudiante"
            empresas={empresas}
            onRecargar={cargarLineaTiempo}
          />
        )}
      </div>
    );
  }

  if (initialLoading) {
    return <div className="loading">Cargando expedientes de estudiantes...</div>;
  }

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1>Expedientes de estudiantes</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.03rem', marginTop: '.25rem' }}>
            Busca un estudiante para revisar su expediente: programa, semestre, módulo que cursa, documentos y calificación EFSRT.
          </p>
        </div>
        <span className="badge badge-outline" style={{ whiteSpace: 'nowrap' }}>
          {estudiantes.length} resultado{estudiantes.length === 1 ? '' : 's'}
        </span>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 280 }}>
            <span
              aria-hidden
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-secondary)',
                pointerEvents: 'none',
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
            </span>
            <input
              ref={inputRef}
              className="form-input"
              style={{
                paddingLeft: '2.35rem',
                paddingRight: buscar ? '2.3rem' : undefined,
                borderColor: buscando ? 'var(--accent)' : undefined,
              }}
              placeholder="Buscar por nombre, código, correo o DNI"
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
              autoComplete="off"
            />
            {buscar && (
              <button
                type="button"
                onClick={() => { setBuscar(''); inputRef.current?.focus(); }}
                aria-label="Limpiar búsqueda"
                className="btn btn-outline btn-sm"
                style={{
                  position: 'absolute',
                  right: 6,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  padding: '.15rem .45rem',
                  minHeight: 0,
                }}
              >
                ×
              </button>
            )}
          </div>
          {buscando && (
            <span style={{ color: 'var(--accent)', fontSize: '.94rem', fontWeight: 700 }}>
              Buscando…
            </span>
          )}
        </div>
        <div style={{ marginTop: '.5rem', color: 'var(--text-secondary)', fontSize: '.9rem' }}>
          La búsqueda se actualiza automáticamente mientras escribes.
        </div>
      </div>

      <div className="card" style={{ position: 'relative', minHeight: 120, paddingTop: buscando ? '1.45rem' : undefined }}>
        {buscando && (
          <div
            aria-hidden
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 2,
              background: 'var(--c-blue-soft)',
              overflow: 'hidden',
              borderRadius: '14px 14px 0 0',
            }}
          >
            <div style={{ width: '35%', height: '100%', background: 'var(--accent)', animation: 'searchbar 1s ease-in-out infinite' }} />
          </div>
        )}

        {estudiantes.length === 0 ? (
          <div className="empty" style={{ padding: '2rem 1rem' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 750, color: 'var(--text-primary)', marginBottom: '.2rem' }}>
              {buscarDebounced ? 'No se encontraron estudiantes' : 'No hay estudiantes registrados'}
            </div>
            <div style={{ fontSize: '.99rem' }}>
              {buscarDebounced ? 'Prueba con otro nombre, código, correo o DNI.' : 'Cuando existan estudiantes, aparecerán aquí.'}
            </div>
            {buscarDebounced && (
              <button className="btn btn-outline btn-sm" style={{ marginTop: '.85rem' }} onClick={() => setBuscar('')}>
                Limpiar búsqueda
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper" style={{ opacity: buscando ? 0.65 : 1, transition: 'opacity .15s ease' }}>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Estudiante</th>
                  <th>Programa / Semestre</th>
                  <th>Módulo que cursa</th>
                  <th>Estado de prácticas</th>
                  <th style={{ textAlign: 'right' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const grupoDe = (est: EstudianteConModulos) => {
                    const ep = est.estado_practica || 'sin_practicas';
                    const ec = est.estado_practica_detalle?.estado_carpeta;
                    if (ec === 'en_curso') return { p: 1, label: 'Haciendo (en proceso)' };
                    if (ec === 'culminada') return { p: 2, label: 'Pendientes de revisión' };
                    if (ec === 'observada' || ec === 'desaprobada') return { p: 3, label: 'Pendientes de atención' };
                    if (ep === 'en_practicas' || ec === 'solicitada' || ec === 'en_tramite' || ec === 'aprobada_para_iniciar') return { p: 4, label: 'En trámite / pendientes de inicio' };
                    if (ep === 'con_registro') return { p: 5, label: 'Con registro' };
                    if (ep === 'completado' || ec === 'aprobada') return { p: 6, label: 'Completados' };
                    return { p: 7, label: 'No iniciaron' };
                  };
                  const sorted = [...estudiantes].sort((a, b) => {
                    const pa = grupoDe(a).p, pb = grupoDe(b).p;
                    if (pa !== pb) return pa - pb;
                    return `${a.apellidos || ''} ${a.nombres || ''}`.localeCompare(`${b.apellidos || ''} ${b.nombres || ''}`);
                  });
                  let grupoActual = '';
                  return sorted.flatMap((est) => {
                    const ep = est.estado_practica || 'sin_practicas';
                    const det = est.estado_practica_detalle;
                    const g = grupoDe(est);
                    const mostrarHeader = g.label !== grupoActual;
                    grupoActual = g.label;
                    const labelCarpeta = (s?: string) => {
                      switch (s) {
                        case 'aprobada': return 'Aprobado';
                        case 'en_curso': return 'En proceso';
                        case 'culminada': return 'Culminado (revisión supervisor)';
                        case 'solicitada': case 'en_tramite': case 'aprobada_para_iniciar': return 'No inició / En trámite';
                        case 'observada': return 'Observado';
                        case 'desaprobada': return 'Desaprobado';
                        case 'retiro': return 'Retiro';
                        default: return s ? s.replace(/_/g, ' ') : '';
                      }
                    };
                    const badge = ep === 'en_practicas' ? 'badge-active' : ep === 'completado' ? 'badge-outline' : ep === 'con_registro' ? 'badge-info' : 'badge-inactive';
                    const text = ep === 'en_practicas' ? 'En proceso' : ep === 'completado' ? 'Completado' : ep === 'con_registro' ? labelCarpeta(det?.estado_carpeta) || 'Con registro' : 'No inició / Sin prácticas';
                    const rows: any[] = [];
                    if (mostrarHeader) {
                      rows.push(
                        <tr key={`g-${est.id_estudiante}-${g.p}`}>
                          <td colSpan={6} style={{ background: 'var(--c-surface-2, rgba(0,0,0,.03))', fontWeight: 800, fontSize: '.92rem', color: 'var(--text-secondary)', padding: '.45rem .75rem', letterSpacing: '.01em' }}>
                            {g.label}
                          </td>
                        </tr>
                      );
                    }
                    rows.push(
                      <tr key={est.id_estudiante}>
                        <td>
                          <span className="badge badge-outline" style={{ fontFamily: 'monospace' }}>
                            {est.codigo_estudiante || '—'}
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 700 }}>{est.apellidos}, {est.nombres}</div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>DNI: {est.dni || '-'}</div>
                        </td>
                        <td style={{ fontSize: '.96rem' }}>
                          <div>{est.programa?.nombre || <span style={{ color: 'var(--text-secondary)' }}>Sin programa</span>}</div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>Semestre {est.semestre_actual ?? 1}</div>
                        </td>
                        <td style={{ fontSize: '.96rem' }}>
                          {est.modulo_actual ? (
                            <>
                              <span className="badge badge-active" style={{ marginRight: '.35rem' }}>M{est.modulo_actual.numero_modulo}</span>
                              {est.modulo_actual.nombre_modulo}
                            </>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>—</span>
                          )}
                        </td>
                        <td style={{ fontSize: '.94rem' }}>
                          <span className={`badge ${badge}`}>{text}</span>
                          {det?.modulo && <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem', marginTop: '.2rem' }}>{det.modulo}</div>}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <Link href={`/documentos/estudiante/${est.id_estudiante}`} className="btn btn-primary btn-sm">
                            Revisar expediente
                          </Link>
                        </td>
                      </tr>
                    );
                    return rows;
                  });
                })()}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes searchbar {
          0% { transform: translateX(-120%); }
          100% { transform: translateX(320%); }
        }
      `}</style>
    </div>
  );
}
