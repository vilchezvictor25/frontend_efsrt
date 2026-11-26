'use client';

import { useEffect, useMemo, useState } from 'react';
import { EstadisticasEfsrt, efsrtApi } from '@/lib/api';

const estadoLabel: Record<string, { text: string; className: string }> = {
  en_practicas: { text: 'En prácticas', className: 'badge-active' },
  completado: { text: 'Completado', className: 'badge-outline' },
  sin_practicas: { text: 'Sin prácticas', className: 'badge-inactive' },
};

const labelEstadoCarpeta = (estado?: string | null) => {
  switch (estado) {
    case 'aprobada': return 'Aprobado';
    case 'en_curso': return 'En proceso';
    case 'solicitada':
    case 'en_tramite':
    case 'aprobada_para_iniciar': return 'No inició / En trámite';
    case 'culminada': return 'Culminado (revisión por supervisor)';
    case 'observada': return 'Observado (requiere corrección)';
    case 'desaprobada': return 'Desaprobado';
    case 'retiro': return 'Retiro';
    default: return estado ? estado.replace(/_/g, ' ') : 'Sin estado';
  }
};

export default function EstadisticasPage() {
  const [data, setData] = useState<EstadisticasEfsrt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState<'todos' | 'en_practicas' | 'sin_practicas' | 'completado'>('todos');
  const [buscar, setBuscar] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await efsrtApi.estadisticas();
        setData(res);
        setError('');
      } catch (e: any) {
        setError(e.message || 'Error al cargar estadísticas.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const estudiantesFiltrados = useMemo(() => {
    if (!data) return [];
    const q = buscar.trim().toLowerCase();
    return data.estudiantes.filter((e) => {
      if (filtro !== 'todos' && e.estado_practica !== filtro) return false;
      if (!q) return true;
      return `${e.nombres} ${e.apellidos} ${e.codigo_estudiante || ''} ${e.dni || ''} ${e.programa || ''}`.toLowerCase().includes(q);
    });
  }, [data, filtro, buscar]);

  if (loading) return <div className="loading">Cargando estadísticas de EFSRT...</div>;
  if (error) return <div><div className="page-header"><h1>Estadísticas EFSRT</h1></div><div className="alert alert-error">{error}</div></div>;
  if (!data) return null;

  const { resumen, por_modulo } = data;
  const porPrograma = data.por_programa && data.por_programa.length > 0
    ? data.por_programa
    : [{ id_programa: null, programa: 'Programas de estudio', alumnos_en_practicas: resumen.alumnos_en_practicas, alumnos_aprobados: resumen.alumnos_completados, alumnos_con_carpeta: resumen.total_alumnos - resumen.alumnos_sin_practicas, modulos: por_modulo }];
  const maxModulo = Math.max(1, ...por_modulo.map((m) => Math.max(m.alumnos_en_practicas, m.alumnos_total, m.alumnos_aprobados)));

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1>Estadísticas de Prácticas EFSRT</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '.35rem' }}>
            Resumen general y desglose por programa de estudios: alumnos, estado de prácticas y distribución por módulo.
          </p>
          <p style={{ color: 'var(--text-secondary)', marginTop: '.2rem', fontSize: '.96rem' }}>
            Flujo: el supervisor revisa los documentos; tras la aprobación de todos los documentos, el administrador/responsable registra el cierre final.
          </p>
          {data.vista_supervisor && (
            <div className="alert alert-info" style={{ marginTop: '.75rem' }}>
              Vista de supervisor: las estadísticas muestran únicamente los módulos que tienes asignados.
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
        <StatCard label="Total de alumnos" value={resumen.total_alumnos} accent="var(--c-ink)" />
        <StatCard label="En proceso / prácticas" value={resumen.alumnos_en_practicas} accent="var(--c-blue)" />
        <StatCard label="No iniciaron / sin prácticas" value={resumen.alumnos_sin_practicas} accent="var(--c-yellow)" />
        <StatCard label="Completados / aprobados" value={resumen.alumnos_completados} accent="var(--c-green)" />
      </div>

      <h2 style={{ fontSize: '1.21rem', fontWeight: 800, marginBottom: '.75rem' }}>Por programa de estudios</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.25rem' }}>
        {porPrograma.map((prog, idx) => (
          <div key={prog.id_programa ?? `prog-${idx}`} className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '.85rem' }}>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.16rem', color: 'var(--text-primary)' }}>{prog.programa}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '.94rem', marginTop: '.15rem' }}>
                  Distribución de alumnos y estado de prácticas por módulo formativo.
                </div>
              </div>
              <div style={{ display: 'flex', gap: '.45rem', flexWrap: 'wrap' }}>
                <span className="badge badge-active">{prog.alumnos_en_practicas} en proceso</span>
                <span className="badge badge-outline">{prog.alumnos_aprobados} aprobados</span>
                <span className="badge badge-info">{prog.alumnos_con_carpeta} con carpeta</span>
              </div>
            </div>

            {prog.modulos.length === 0 ? (
              <div className="empty" style={{ padding: '1rem' }}>Sin módulos para mostrar.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
                {prog.modulos.map((m) => (
                  <div key={m.id_modulo} style={{ padding: '.9rem', border: '1px solid var(--border)', borderRadius: 12, background: 'var(--c-surface-2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '.55rem' }}>
                      <div>
                        <div style={{ fontWeight: 750, color: 'var(--text-primary)' }}>Módulo {m.numero_modulo}: {m.nombre_modulo}</div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '.92rem' }}>{m.horas_requeridas} horas · {m.creditos} créditos</div>
                      </div>
                      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap' }}>
                        <span className="badge badge-active">{m.alumnos_en_practicas} en proceso</span>
                        <span className="badge badge-outline">{m.alumnos_aprobados} aprobados</span>
                        <span className="badge badge-inactive">{m.alumnos_total} con carpeta</span>
                      </div>
                    </div>
                    <Meter label="En proceso" value={m.alumnos_en_practicas} max={maxModulo} color="var(--c-blue)" />
                    <Meter label="Aprobados" value={m.alumnos_aprobados} max={maxModulo} color="var(--c-green)" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '1.21rem', fontWeight: 750 }}>Detalle de alumnos</h2>
          <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
            <input className="form-input" style={{ width: 240 }} placeholder="Buscar por nombre, código, DNI o programa" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
            <select className="form-input" style={{ width: 190 }} value={filtro} onChange={(e) => setFiltro(e.target.value as any)}>
              <option value="todos">Todos</option>
              <option value="en_practicas">En proceso / prácticas</option>
              <option value="sin_practicas">No inició / sin prácticas</option>
              <option value="completado">Completado</option>
            </select>
          </div>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Alumno</th>
                <th>Código / DNI</th>
                <th>Programa</th>
                <th>Estado general</th>
                <th>Prácticas (módulo / estado)</th>
              </tr>
            </thead>
            <tbody>
              {estudiantesFiltrados.map((e) => {
                const st = estadoLabel[e.estado_practica] || estadoLabel.sin_practicas;
                return (
                  <tr key={e.id_estudiante}>
                    <td style={{ fontWeight: 650 }}>{e.apellidos}, {e.nombres}</td>
                    <td>
                      <div>{e.codigo_estudiante || '-'}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>{e.dni || ''}</div>
                    </td>
                    <td style={{ fontSize: '.94rem' }}>{e.programa || '-'}</td>
                    <td><span className={`badge ${st.className}`}>{st.text}</span></td>
                    <td style={{ fontSize: '.92rem' }}>
                      {e.carpetas.length === 0 ? (
                        <span style={{ color: 'var(--text-secondary)' }}>Sin prácticas registradas (no inició)</span>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '.3rem' }}>
                          {e.carpetas.map((c) => (
                            <div key={c.id_carpeta}>
                              <strong>{c.modulo || `Módulo ${c.id_modulo}`}</strong>
                              {' · '}
                              <span className="badge badge-outline" style={{ fontSize: '.84rem', padding: '.1rem .35rem' }}>{labelEstadoCarpeta(c.estado_carpeta)}</span>
                              {c.empresa ? <span style={{ color: 'var(--text-secondary)' }}>{` · ${c.empresa}`}</span> : ''}
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
              {estudiantesFiltrados.length === 0 && (
                <tr><td colSpan={5}><div className="empty">No hay alumnos que coincidan con el filtro.</div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: '0 auto 0 0', width: 4, background: accent }} />
      <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem', fontWeight: 650, textTransform: 'uppercase', letterSpacing: '.5px' }}>{label}</div>
      <div style={{ fontSize: '2.2rem', fontWeight: 850, marginTop: '.2rem', color: 'var(--text-primary)' }}>{value}</div>
    </div>
  );
}

function Meter({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div style={{ marginTop: '.45rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.88rem', color: 'var(--text-secondary)', marginBottom: '.2rem' }}>
        <span>{label}</span><span>{value}</span>
      </div>
      <div style={{ height: 8, borderRadius: 999, background: 'var(--border-light)', overflow: 'hidden' }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 999 }} />
      </div>
    </div>
  );
}
