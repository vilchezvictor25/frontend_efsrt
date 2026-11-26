'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Supervisor, supervisoresApi, efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function SupervisoresList() {
  const { hasRole } = useAuth();
  const esResponsable = hasRole('admin', 'responsable_efsrt');

  const [items, setItems] = useState<Supervisor[]>([]);
  const [asignaciones, setAsignaciones] = useState<any[]>([]);
  const [estructura, setEstructura] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modal para nueva asignación
  const [modalAsignar, setModalAsignar] = useState(false);
  const [selPeriodo, setSelPeriodo] = useState<number>(1);
  const [selModulo, setSelModulo] = useState<number>(1);
  const [selUserId, setSelUserId] = useState<number>(0);
  const [guardandoAsignacion, setGuardandoAsignacion] = useState(false);

  const cargar = async () => {
    setLoading(true);
    try {
      const [sups, asigs, estr] = await Promise.all([
        supervisoresApi.listar(),
        efsrtApi.listarAsignaciones(),
        efsrtApi.getEstructura(),
      ]);
      setItems(Array.isArray(sups) ? sups : []);
      setAsignaciones(Array.isArray(asigs) ? asigs : []);
      setEstructura(Array.isArray(estr) ? estr : []);
      setError('');
    } catch {
      setError('Error al cargar datos de supervisión.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const handleGuardarAsignacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selUserId || !selModulo) return;

    try {
      setGuardandoAsignacion(true);
      await efsrtApi.asignarSupervisor({
        id_periodo: selPeriodo,
        id_modulo: selModulo,
        user_id: selUserId,
      });
      setModalAsignar(false);
      setSelUserId(0);
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al asignar docente supervisor');
    } finally {
      setGuardandoAsignacion(false);
    }
  };

  const { programasConModulos, modulosDisponibles } = useMemo(() => {
    const programas = (Array.isArray(estructura) ? estructura : [])
      .map((prog: any) => ({
        id_programa: prog.id_programa,
        nombre: prog.nombre,
        codigo: prog.codigo,
        modulos: prog.planes?.[0]?.modulos || [],
      }))
      .filter((p: any) => p.modulos.length > 0);
    const mods = programas.flatMap((p: any) =>
      p.modulos.map((m: any) => ({ ...m, programa_nombre: p.nombre, programa_codigo: p.codigo }))
    );
    return { programasConModulos: programas, modulosDisponibles: mods };
  }, [estructura]);

  useEffect(() => {
    if (modulosDisponibles.length > 0 && !modulosDisponibles.some((m: any) => m.id_modulo === selModulo)) {
      setSelModulo(modulosDisponibles[0].id_modulo);
    }
  }, [modulosDisponibles, selModulo]);

  if (loading) return <div className="loading">Cargando asignaciones y supervisores...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Supervisores & Asignaciones de EFSRT</h1>
          <span style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>
            Asignación rotativa de docentes supervisores por módulo y periodo lectivo
          </span>
        </div>
        <div style={{ display: 'flex', gap: '.5rem' }}>
          {esResponsable && (
            <button className="btn btn-primary" onClick={() => setModalAsignar(true)}>
              + Asignar Docente a Módulo
            </button>
          )}
          <Link href="/supervisor/create" className="btn btn-outline">
            Registrar Nuevo Docente
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* 1. Matriz de Asignaciones Vigentes por Módulo */}
      <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
        <h2 style={{ fontSize: '1.21rem', fontWeight: 700, marginBottom: '1rem' }}>
          Asignaciones de Supervisión - Periodo Lectivo 2026-I
        </h2>

        {asignaciones.length === 0 ? (
          <div className="empty">Aún no se han configurado asignaciones para este periodo.</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            {asignaciones.map((asig) => (
              <div
                key={asig.id_asignacion}
                style={{
                  background: 'var(--c-surface-2)',
                  border: '1px solid var(--border)',
                  borderRadius: '10px',
                  padding: '1.25rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.5rem' }}>
                  <span className="badge badge-active">{asig.periodo?.codigo}</span>
                  <span style={{ fontSize: '.9rem', color: 'var(--text-secondary)' }}>
                    Asignado: {asig.fecha_asignacion}
                  </span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.16rem', color: 'var(--accent-light)', marginBottom: '.25rem' }}>
                  Módulo {asig.modulo?.numero_modulo}: {asig.modulo?.nombre_modulo}
                </div>
                <div style={{ fontSize: '1.06rem', fontWeight: 600, marginTop: '.5rem' }}>
                  Docente: {asig.docente?.name}
                </div>
                <div style={{ fontSize: '.9rem', color: 'var(--text-secondary)' }}>
                  {asig.docente?.email}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Directorio Completo de Docentes Supervisores */}
      <div className="card">
        <h2 style={{ fontSize: '1.21rem', fontWeight: 700, marginBottom: '1rem' }}>
          Directorio de Docentes de Prácticas
        </h2>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Docente</th>
                <th>Correo</th>
                <th>DNI</th>
                <th>Teléfono</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id_supervisor}>
                  <td>
                    <span className="badge badge-outline">{i.codigo_supervisor}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{i.nombres} {i.apellidos}</td>
                  <td>{i.correo || '-'}</td>
                  <td>{i.dni || '-'}</td>
                  <td>{i.telefono || '-'}</td>
                  <td>
                    <span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>
                      {i.estado}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <Link href={`/supervisor/${i.id_supervisor}`} className="btn btn-outline btn-sm">
                        Editar
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL: ASIGNAR DOCENTE A MÓDULO */}
      {modalAsignar && (
        <div className="modal-overlay" onClick={() => setModalAsignar(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <div>
                <h3>Asignar Docente Supervisor a Módulo</h3>
                <p>El docente seleccionado supervisará y evaluará los expedientes del módulo en el periodo indicado.</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setModalAsignar(false)} aria-label="Cerrar">×</button>
            </div>

            <form onSubmit={handleGuardarAsignacion} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
              <div className="modal-body">
                <div style={{ display: 'grid', gap: '.85rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Periodo Académico</label>
                    <select
                      className="form-input"
                      value={selPeriodo}
                      onChange={(e) => setSelPeriodo(Number(e.target.value))}
                    >
                      <option value={1}>2026-I (Periodo Activo)</option>
                      <option value={2}>2026-II</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Módulo Formativo a Supervisar</label>
                    <select
                      className="form-input"
                      value={selModulo}
                      onChange={(e) => setSelModulo(Number(e.target.value))}
                    >
                      {programasConModulos.length <= 1 ? (
                        modulosDisponibles.map((m: any) => (
                          <option key={m.id_modulo} value={m.id_modulo}>
                            Módulo {m.numero_modulo}: {m.nombre_modulo}
                          </option>
                        ))
                      ) : (
                        programasConModulos.map((p: any) => (
                          <optgroup key={p.id_programa} label={`${p.nombre}${p.codigo ? ` (${p.codigo})` : ''}`}>
                            {p.modulos.map((m: any) => (
                              <option key={m.id_modulo} value={m.id_modulo}>
                                Módulo {m.numero_modulo}: {m.nombre_modulo}
                              </option>
                            ))}
                          </optgroup>
                        ))
                      )}
                    </select>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Docente Supervisor (usuario del sistema)</label>
                    <select
                      className="form-input"
                      value={selUserId}
                      onChange={(e) => setSelUserId(Number(e.target.value))}
                      required
                    >
                      <option value={0}>-- Selecciona un docente --</option>
                      {items.filter((sup) => !!sup.user_id).map((sup) => (
                        <option key={sup.id_supervisor} value={sup.user_id!}>
                          {sup.nombres} {sup.apellidos} ({sup.codigo_supervisor})
                        </option>
                      ))}
                    </select>
                    {items.some((sup) => !sup.user_id) && (
                      <div className="alert alert-info" style={{ marginTop: '.65rem', marginBottom: 0, padding: '.6rem .75rem', fontSize: '.92rem' }}>
                        Algunos docentes no tienen usuario vinculado y no pueden asignarse hasta que se les genere acceso.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModalAsignar(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={guardandoAsignacion || !selUserId}>
                  {guardandoAsignacion ? 'Asignando...' : 'Guardar asignación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
