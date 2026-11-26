'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CarpetaGestion, Empresa, efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EmpresasList() {
  const { hasRole } = useAuth();
  const puedeVerEmpresas = hasRole('admin', 'responsable_efsrt', 'supervisor');
  const puedeGestionarConvenio = hasRole('admin', 'responsable_efsrt', 'supervisor');
  const puedeAsignarEmpresa = hasRole('admin', 'responsable_efsrt');

  const [items, setItems] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filtroConvenio, setFiltroConvenio] = useState<'todos' | 'con_convenio' | 'en_tramite'>('todos');
  const [buscar, setBuscar] = useState('');

  // Modal para editar convenio
  const [empresaConvenio, setEmpresaConvenio] = useState<Empresa | null>(null);
  const [tieneConvenio, setTieneConvenio] = useState(false);
  const [estadoConvenio, setEstadoConvenio] = useState('con_convenio');
  const [inicioConvenio, setInicioConvenio] = useState('');
  const [finConvenio, setFinConvenio] = useState('');
  const [guardandoConvenio, setGuardandoConvenio] = useState(false);

  // Modal: asignar empresa a estudiante/carpeta (responsable/admin)
  const [empresaAsignar, setEmpresaAsignar] = useState<Empresa | null>(null);
  const [carpetas, setCarpetas] = useState<CarpetaGestion[]>([]);
  const [cargandoCarpetas, setCargandoCarpetas] = useState(false);
  const [carpetaSel, setCarpetaSel] = useState<number>(0);
  const [guardandoAsignacion, setGuardandoAsignacion] = useState(false);

  const cargar = async () => {
    setLoading(true);
    try {
      const d = await efsrtApi.listarEmpresas(
        filtroConvenio === 'con_convenio' ? true : undefined,
        buscar || undefined
      );
      let list = Array.isArray(d) ? d : [];
      if (filtroConvenio === 'en_tramite') {
        list = list.filter((e) => e.estado_convenio === 'en_tramite');
      }
      setItems(list);
      setError('');
    } catch {
      setError('Error al cargar directorio de empresas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [filtroConvenio, buscar]);

  const abrirGestionConvenio = (e: Empresa) => {
    setEmpresaConvenio(e);
    setTieneConvenio(!!e.tiene_convenio);
    setEstadoConvenio(e.estado_convenio || (e.tiene_convenio ? 'con_convenio' : 'en_tramite'));
    setInicioConvenio(e.fecha_convenio_inicio ? String(e.fecha_convenio_inicio).slice(0, 10) : '');
    setFinConvenio(e.fecha_convenio_fin ? String(e.fecha_convenio_fin).slice(0, 10) : '');
  };

  const handleGuardarConvenio = async () => {
    if (!empresaConvenio) return;
    try {
      setGuardandoConvenio(true);
      await efsrtApi.actualizarConvenio(empresaConvenio.id_empresa!, {
        tiene_convenio: estadoConvenio === 'con_convenio',
        estado_convenio: estadoConvenio,
        fecha_convenio_inicio: inicioConvenio || undefined,
        fecha_convenio_fin: finConvenio || undefined,
      });
      setEmpresaConvenio(null);
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al actualizar convenio');
    } finally {
      setGuardandoConvenio(false);
    }
  };

  const abrirAsignarEmpresa = async (empresa: Empresa) => {
    setEmpresaAsignar(empresa);
    setCarpetaSel(0);
    setCargandoCarpetas(true);
    try {
      const data = await efsrtApi.listarCarpetasGestion();
      setCarpetas(Array.isArray(data) ? data : []);
    } catch (err: any) {
      alert(err.message || 'Error al cargar carpetas de estudiantes.');
      setCarpetas([]);
    } finally {
      setCargandoCarpetas(false);
    }
  };

  const handleAsignarEmpresa = async () => {
    if (!empresaAsignar || !carpetaSel) return;
    try {
      setGuardandoAsignacion(true);
      await efsrtApi.asignarEmpresaACarpeta(carpetaSel, empresaAsignar.id_empresa!);
      setEmpresaAsignar(null);
      await cargar();
    } catch (err: any) {
      alert(err.message || 'Error al asignar empresa al estudiante.');
    } finally {
      setGuardandoAsignacion(false);
    }
  };

  if (!puedeVerEmpresas) {
    return (
      <div className="card" style={{ maxWidth: 720 }}>
        <div className="empty">
          <div style={{ fontWeight: 750, color: 'var(--text-primary)', marginBottom: '.35rem' }}>Acceso no disponible para estudiantes</div>
          <div>Esta sección es para gestión de empresas y convenios. Como estudiante, usa tu <strong>seguimiento de prácticas EFSRT</strong>.</div>
          <div style={{ marginTop: '.9rem' }}><Link href="/documentos" className="btn btn-primary">Ir a mi seguimiento de prácticas</Link></div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Directorio de Empresas & Convenios</h1>
          <span style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>
            Empresas para prácticas preprofesionales de EFSRT y estado de convenios institucionales
          </span>
        </div>
        <Link href="/empresas/create" className="btn btn-primary">
          + Registrar Empresa
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filtros y Búsqueda */}
      <div className="card" style={{ marginBottom: '1rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ flex: '1', minWidth: '240px' }}>
          <input
            className="form-input"
            placeholder="Buscar por Razón Social, RUC o rubro..."
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${filtroConvenio === 'todos' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFiltroConvenio('todos')}
          >
            Todas ({items.length})
          </button>
          <button
            className={`btn btn-sm ${filtroConvenio === 'con_convenio' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFiltroConvenio('con_convenio')}
          >
            ★ Con Convenio Vigente
          </button>
          <button
            className={`btn btn-sm ${filtroConvenio === 'en_tramite' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setFiltroConvenio('en_tramite')}
          >
            ⏳ En Trámite de Convenio
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading">Cargando empresas...</div>
      ) : items.length === 0 ? (
        <div className="card"><div className="empty">No se encontraron empresas con los criterios seleccionados.</div></div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>RUC</th>
                  <th>Razón Social</th>
                  <th>Rubro / Sector</th>
                  <th>Convenio Institucional</th>
                  <th>Contacto / Teléfono</th>
                  <th>Ciudad</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => {
                  const tieneConv = i.estado_convenio === 'con_convenio' || i.tiene_convenio;
                  const enTramite = i.estado_convenio === 'en_tramite';

                  return (
                    <tr key={i.id_empresa}>
                      <td>
                        <span style={{ fontFamily: 'monospace' }}>{i.ruc || 'S/N'}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {i.razon_social}
                        {i.direccion && (
                          <div style={{ fontSize: '.87rem', color: 'var(--text-secondary)' }}>
                            {i.direccion}
                          </div>
                        )}
                      </td>
                      <td>{i.sector_economico || '-'}</td>
                      <td>
                        {tieneConv ? (
                          <div>
                            <span className="badge badge-active">★ Convenio Vigente</span>
                            {i.fecha_convenio_fin && (
                              <div style={{ fontSize: '.87rem', color: 'var(--text-secondary)', marginTop: '.2rem' }}>
                                Vigente hasta: {String(i.fecha_convenio_fin).slice(0, 10)}
                              </div>
                            )}
                          </div>
                        ) : enTramite ? (
                          <span className="badge badge-warning">⏳ En Trámite</span>
                        ) : (
                          <span className="badge badge-inactive">Sin Convenio</span>
                        )}
                      </td>
                      <td>
                        {i.contacto_nombre && <div style={{ fontSize: '.95rem' }}>{i.contacto_nombre}</div>}
                        <div style={{ fontSize: '.9rem', color: 'var(--text-secondary)' }}>
                          {i.contacto_telefono || i.telefono_empresa || '-'}
                        </div>
                      </td>
                      <td>{i.ciudad || 'Lima'}</td>
                      <td>
                        <div className="actions">
                          {puedeGestionarConvenio && (
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => abrirGestionConvenio(i)}
                            >
                              Gestionar Convenio
                            </button>
                          )}
                          {puedeAsignarEmpresa && (
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => abrirAsignarEmpresa(i)}
                              title="Asignar esta empresa a la carpeta de un estudiante"
                            >
                              Asignar a alumno
                            </button>
                          )}
                          <Link href={`/empresas/${i.id_empresa}`} className="btn btn-outline btn-sm">
                            Detalles
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: GESTIÓN DE CONVENIO (RESPONSABLE EFSRT) */}
      {empresaConvenio && (
        <div className="modal-overlay" onClick={() => setEmpresaConvenio(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3>Convenio: {empresaConvenio.razon_social}</h3>
              <button className="modal-close" onClick={() => setEmpresaConvenio(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: '.99rem', marginBottom: '1rem' }}>
                Actualiza el estado del convenio institucional de prácticas para este centro laboral.
              </p>

              <div className="form-group">
                <label className="form-label">Estado del Convenio</label>
                <select
                  className="form-input"
                  value={estadoConvenio}
                  onChange={(e) => setEstadoConvenio(e.target.value)}
                >
                  <option value="con_convenio">Con Convenio Vigente</option>
                  <option value="en_tramite">En Trámite de Suscripción</option>
                  <option value="sin_convenio">Sin Convenio (Empresa Externa)</option>
                </select>
              </div>

              {estadoConvenio === 'con_convenio' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Fecha de Inicio</label>
                    <input
                      type="date"
                      className="form-input"
                      value={inicioConvenio}
                      onChange={(e) => setInicioConvenio(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fecha de Caducidad</label>
                    <input
                      type="date"
                      className="form-input"
                      value={finConvenio}
                      onChange={(e) => setFinConvenio(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setEmpresaConvenio(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleGuardarConvenio} disabled={guardandoConvenio}>
                {guardandoConvenio ? 'Guardando...' : 'Guardar Convenio'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ASIGNAR EMPRESA A ALUMNO/CARPETA (RESPONSABLE/ADMIN) */}
      {empresaAsignar && (
        <div className="modal-overlay" onClick={() => setEmpresaAsignar(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px' }}>
            <div className="modal-header">
              <h3>Asignar empresa a alumno</h3>
              <button className="modal-close" onClick={() => setEmpresaAsignar(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: '.99rem', marginBottom: '1rem' }}>
                Empresa seleccionada: <strong style={{ color: 'var(--text-primary)' }}>{empresaAsignar.razon_social}</strong>.
                Elige la carpeta de prácticas (alumno + módulo) a la que se asignará esta empresa.
              </p>
              {cargandoCarpetas ? (
                <div className="loading" style={{ minHeight: 120 }}>Cargando carpetas...</div>
              ) : (
                <div className="form-group">
                  <label className="form-label">Carpeta del estudiante</label>
                  <select className="form-input" value={carpetaSel} onChange={(e) => setCarpetaSel(Number(e.target.value))}>
                    <option value={0}>-- Selecciona alumno y módulo --</option>
                    {carpetas.map((c) => (
                      <option key={c.id_carpeta} value={c.id_carpeta}>
                        {(c.estudiante ? `${c.estudiante.apellidos}, ${c.estudiante.nombres}` : `Estudiante ${c.id_estudiante}`)}
                        {' — '}
                        {c.modulo ? `Módulo ${c.modulo.numero_modulo}` : `Módulo ${c.id_modulo}`}
                        {c.empresa ? ` (actual: ${c.empresa.razon_social})` : ' (sin empresa)'}
                      </option>
                    ))}
                  </select>
                  {carpetas.length === 0 && (
                    <div style={{ marginTop: '.5rem', fontSize: '.92rem', color: 'var(--text-secondary)' }}>
                      No hay carpetas registradas. Los estudiantes deben solicitar/aperturar su carpeta antes de asignar empresa.
                    </div>
                  )}
                </div>
              )}
              <div style={{ fontSize: '.92rem', color: 'var(--text-secondary)', marginTop: '.5rem' }}>
                También puedes cambiar la empresa desde la gestión de la carpeta del alumno cuando corresponda.
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setEmpresaAsignar(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleAsignarEmpresa} disabled={guardandoAsignacion || !carpetaSel || cargandoCarpetas}>
                {guardandoAsignacion ? 'Asignando...' : 'Asignar empresa'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
