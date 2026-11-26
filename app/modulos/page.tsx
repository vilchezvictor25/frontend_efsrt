'use client';

import { useEffect, useMemo, useState } from 'react';
import { LineaPractica, ModuloFormativo, efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

type ModuloEditable = Pick<ModuloFormativo, 'nombre_modulo' | 'horas_requeridas' | 'creditos' | 'semestres_referenciales'>;

export default function ModulosList() {
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'responsable_efsrt');
  const esSupervisor = hasRole('supervisor') && !puedeGestionar;

  const [programas, setProgramas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Modal: nueva línea
  const [moduloParaLinea, setModuloParaLinea] = useState<ModuloFormativo | null>(null);
  const [nombreLinea, setNombreLinea] = useState('');
  const [descLinea, setDescLinea] = useState('');
  const [guardandoLinea, setGuardandoLinea] = useState(false);

  // Modal: editar línea
  const [lineaEditando, setLineaEditando] = useState<LineaPractica | null>(null);
  const [editNombreLinea, setEditNombreLinea] = useState('');
  const [editDescLinea, setEditDescLinea] = useState('');

  // Modal: editar módulo
  const [moduloEditando, setModuloEditando] = useState<ModuloFormativo | null>(null);
  const [formModulo, setFormModulo] = useState<ModuloEditable>({
    nombre_modulo: '',
    horas_requeridas: 0,
    creditos: 0,
    semestres_referenciales: '',
  });
  const [guardandoModulo, setGuardandoModulo] = useState(false);

  const cargar = async () => {
    setLoading(true);
    try {
      const d = await efsrtApi.getEstructura();
      setProgramas(Array.isArray(d) ? d : []);
      setError('');
    } catch (e: any) {
      setError(e.message || 'Error al cargar estructura de módulos y líneas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const totalLineas = useMemo(() => {
    let n = 0;
    programas.forEach((p) => p.planes?.[0]?.modulos?.forEach((m: any) => {
      n += (m.lineas || []).filter((l: any) => l.estado === 'activo').length;
    }));
    return n;
  }, [programas]);

  const handleCrearLinea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduloParaLinea || !nombreLinea.trim()) return;
    try {
      setGuardandoLinea(true);
      await efsrtApi.agregarLinea(moduloParaLinea.id_modulo, {
        nombre_linea: nombreLinea.trim(),
        descripcion: descLinea.trim(),
      });
      setModuloParaLinea(null);
      setNombreLinea('');
      setDescLinea('');
      setMensaje('Línea de práctica creada correctamente.');
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al agregar línea de práctica');
    } finally {
      setGuardandoLinea(false);
    }
  };

  const abrirEditarLinea = (linea: LineaPractica) => {
    setLineaEditando(linea);
    setEditNombreLinea(linea.nombre_linea || '');
    setEditDescLinea(linea.descripcion || '');
  };

  const handleGuardarLinea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lineaEditando) return;
    try {
      setGuardandoLinea(true);
      await efsrtApi.actualizarLinea(lineaEditando.id_linea, {
        nombre_linea: editNombreLinea.trim(),
        descripcion: editDescLinea.trim(),
      });
      setLineaEditando(null);
      setMensaje('Línea de práctica actualizada correctamente.');
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al actualizar línea de práctica');
    } finally {
      setGuardandoLinea(false);
    }
  };

  const handleEliminarLinea = async (idLinea: number) => {
    if (!confirm('¿Deseas deshabilitar esta línea de práctica?')) return;
    try {
      await efsrtApi.eliminarLinea(idLinea);
      setMensaje('Línea de práctica deshabilitada.');
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al eliminar');
    }
  };

  const abrirEditarModulo = (mod: ModuloFormativo) => {
    setModuloEditando(mod);
    setFormModulo({
      nombre_modulo: mod.nombre_modulo,
      horas_requeridas: mod.horas_requeridas,
      creditos: mod.creditos,
      semestres_referenciales: mod.semestres_referenciales || '',
    });
  };

  const handleGuardarModulo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!moduloEditando) return;
    try {
      setGuardandoModulo(true);
      await efsrtApi.actualizarModulo(moduloEditando.id_modulo, formModulo);
      setModuloEditando(null);
      setMensaje('Módulo actualizado correctamente (horas y créditos guardados).');
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al actualizar módulo');
    } finally {
      setGuardandoModulo(false);
    }
  };

  if (loading) return <div className="loading">Cargando estructura curricular de EFSRT...</div>;

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start', gap: '1rem' }}>
        <div>
          <h1>Módulos Formativos y Líneas de Práctica</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '.35rem', maxWidth: 760 }}>
            Gestiona la estructura modular de EFSRT: configura las <strong>horas de prácticas</strong> y <strong>créditos</strong> por módulo,
            y define o edita las líneas de práctica disponibles para los estudiantes.
          </p>
          {esSupervisor && (
            <div className="alert alert-info" style={{ marginTop: '.75rem' }}>
              Vista de supervisor: solo se muestran los módulos asignados por el responsable o administrador.
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          <span className="badge badge-outline">{programas.length} programa(s)</span>
          <span className="badge badge-active">{totalLineas} líneas activas</span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {mensaje && <div className="alert alert-info">{mensaje}</div>}

      {programas.length === 0 ? (
        <div className="card"><div className="empty">No hay módulos disponibles para tu perfil o aún no se ha configurado la estructura académica.</div></div>
      ) : (
        programas.map((prog) => (
          <div key={prog.id_programa} style={{ marginBottom: '2rem' }}>
            <div className="card" style={{ marginBottom: '1rem', background: 'var(--c-surface-2)', borderColor: 'var(--c-blue-soft-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-active">{prog.codigo}</span>
                    <span style={{ fontSize: '1.32rem', fontWeight: 800 }}>{prog.nombre}</span>
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '.99rem', marginTop: '.3rem' }}>
                    {prog.nivel} · {prog.duracion_semestres} semestres
                  </div>
                </div>
                <span className="badge badge-outline">{prog.planes?.[0]?.nombre || 'Plan vigente'}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {prog.planes?.[0]?.modulos?.map((mod: ModuloFormativo) => {
                const lineasActivas = (mod.lineas || []).filter((l) => l.estado === 'activo');
                return (
                  <div key={mod.id_modulo} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '1.25rem 1.4rem', borderBottom: '1px solid var(--border-light)', display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                      <div style={{ flex: 1, minWidth: 260 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap' }}>
                          <span className="badge badge-active">Módulo {mod.numero_modulo}</span>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '.92rem' }}>Semestres {mod.semestres_referenciales}</span>
                        </div>
                        <h2 style={{ fontSize: '1.26rem', fontWeight: 750, marginTop: '.4rem', color: 'var(--text-primary)' }}>{mod.nombre_modulo}</h2>
                        <div style={{ display: 'flex', gap: '.6rem', flexWrap: 'wrap', marginTop: '.65rem' }}>
                          <div style={{ background: 'var(--c-blue-soft)', border: '1px solid var(--c-blue-soft-border)', borderRadius: 12, padding: '.45rem .75rem' }}>
                            <div style={{ fontSize: '.8rem', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 750, letterSpacing: '.4px' }}>Horas de práctica</div>
                            <div style={{ fontSize: '1.26rem', fontWeight: 800, color: 'var(--text-primary)' }}>{mod.horas_requeridas} h</div>
                          </div>
                          <div style={{ background: 'var(--c-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '.45rem .75rem' }}>
                            <div style={{ fontSize: '.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 750, letterSpacing: '.4px' }}>Créditos</div>
                            <div style={{ fontSize: '1.26rem', fontWeight: 800, color: 'var(--text-primary)' }}>{mod.creditos}</div>
                          </div>
                          <div style={{ background: 'var(--c-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '.45rem .75rem' }}>
                            <div style={{ fontSize: '.8rem', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 750, letterSpacing: '.4px' }}>Líneas activas</div>
                            <div style={{ fontSize: '1.26rem', fontWeight: 800, color: 'var(--text-primary)' }}>{lineasActivas.length}</div>
                          </div>
                        </div>
                      </div>
                      {puedeGestionar && (
                        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                          <button className="btn btn-outline btn-sm" onClick={() => abrirEditarModulo(mod)}>
                            Editar módulo (horas/créditos)
                          </button>
                          <button className="btn btn-primary btn-sm" onClick={() => { setModuloParaLinea(mod); setNombreLinea(''); setDescLinea(''); }}>
                            + Agregar línea
                          </button>
                        </div>
                      )}
                    </div>

                    <div style={{ padding: '1.1rem 1.4rem 1.3rem' }}>
                      <h4 style={{ fontSize: '.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.8px', color: 'var(--text-secondary)', marginBottom: '.85rem' }}>
                        Líneas de práctica del módulo
                      </h4>
                      {lineasActivas.length === 0 ? (
                        <div style={{ color: 'var(--text-secondary)', fontSize: '.99rem', padding: '.9rem', border: '1px dashed var(--border)', borderRadius: 12, background: 'var(--c-surface-2)' }}>
                          Aún no se han configurado líneas de práctica para este módulo.
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '.75rem' }}>
                          {lineasActivas.map((linea) => (
                            <div key={linea.id_linea} style={{ background: 'var(--c-surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem', display: 'flex', flexDirection: 'column', gap: '.5rem' }}>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{linea.nombre_linea}</div>
                              {linea.descripcion && <div style={{ color: 'var(--text-secondary)', fontSize: '.94rem', lineHeight: 1.45 }}>{linea.descripcion}</div>}
                              {puedeGestionar && (
                                <div style={{ display: 'flex', gap: '.4rem', marginTop: '.35rem', flexWrap: 'wrap' }}>
                                  <button className="btn btn-outline btn-sm" onClick={() => abrirEditarLinea(linea)}>Editar</button>
                                  <button className="btn btn-danger btn-sm" onClick={() => handleEliminarLinea(linea.id_linea)}>Deshabilitar</button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}

      {/* Modal: crear línea */}
      {moduloParaLinea && (
        <div className="modal-overlay" onClick={() => setModuloParaLinea(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Nueva línea de práctica</h3>
              <button className="modal-close" onClick={() => setModuloParaLinea(null)}>&times;</button>
            </div>
            <form onSubmit={handleCrearLinea} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
              <div className="modal-body">
                <p style={{ color: 'var(--text-secondary)', fontSize: '.99rem', marginBottom: '1rem' }}>
                  Módulo {moduloParaLinea.numero_modulo}: {moduloParaLinea.nombre_modulo}
                </p>
                <div className="form-group">
                  <label className="form-label">Nombre de la línea *</label>
                  <input className="form-input" value={nombreLinea} onChange={(e) => setNombreLinea(e.target.value)} required placeholder="Ej. Desarrollo de aplicaciones web" />
                </div>
                <div className="form-group">
                  <label className="form-label">Descripción</label>
                  <textarea className="form-textarea" rows={3} value={descLinea} onChange={(e) => setDescLinea(e.target.value)} placeholder="Actividades o competencias asociadas" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModuloParaLinea(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardandoLinea}>{guardandoLinea ? 'Guardando...' : 'Crear línea'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: editar línea */}
      {lineaEditando && (
        <div className="modal-overlay" onClick={() => setLineaEditando(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Editar línea de práctica</h3>
              <button className="modal-close" onClick={() => setLineaEditando(null)}>&times;</button>
            </div>
            <form onSubmit={handleGuardarLinea} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Nombre de la línea *</label>
                  <input className="form-input" value={editNombreLinea} onChange={(e) => setEditNombreLinea(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Descripción</label>
                  <textarea className="form-textarea" rows={3} value={editDescLinea} onChange={(e) => setEditDescLinea(e.target.value)} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setLineaEditando(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardandoLinea}>{guardandoLinea ? 'Guardando...' : 'Guardar cambios'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: editar módulo */}
      {moduloEditando && (
        <div className="modal-overlay" onClick={() => setModuloEditando(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Editar módulo formativo</h3>
              <button className="modal-close" onClick={() => setModuloEditando(null)}>&times;</button>
            </div>
            <form onSubmit={handleGuardarModulo} style={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}>
              <div className="modal-body">
                <p style={{ color: 'var(--text-secondary)', fontSize: '.99rem', marginBottom: '1rem' }}>
                  Configura las horas de práctica y créditos exigidos para este módulo.
                </p>
                <div className="form-group">
                  <label className="form-label">Nombre del módulo *</label>
                  <input className="form-input" value={formModulo.nombre_modulo} onChange={(e) => setFormModulo({ ...formModulo, nombre_modulo: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Horas de práctica *</label>
                    <input type="number" min={1} className="form-input" value={formModulo.horas_requeridas} onChange={(e) => setFormModulo({ ...formModulo, horas_requeridas: Number(e.target.value) })} required />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Créditos *</label>
                    <input type="number" min={0} className="form-input" value={formModulo.creditos} onChange={(e) => setFormModulo({ ...formModulo, creditos: Number(e.target.value) })} required />
                  </div>
                </div>
                <div className="form-group" style={{ marginTop: '.9rem', marginBottom: 0 }}>
                  <label className="form-label">Semestres referenciales</label>
                  <input className="form-input" value={formModulo.semestres_referenciales} onChange={(e) => setFormModulo({ ...formModulo, semestres_referenciales: e.target.value })} placeholder="Ej. I - II" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModuloEditando(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={guardandoModulo}>{guardandoModulo ? 'Guardando...' : 'Guardar módulo'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
