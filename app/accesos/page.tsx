'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { accesosApi, type AccesoItem, type AccesosPanel } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

function BadgeAcceso({ tiene, estado }: { tiene: boolean; estado?: string | null }) {
  if (!tiene) return <span className="badge" style={{ background: 'var(--c-red-bg)', color: 'var(--c-red)', border: '1px solid var(--c-red-border)' }}>Sin acceso</span>;
  if (estado === 'inactivo') return <span className="badge badge-inactive">Acceso inactivo</span>;
  return <span className="badge badge-active">Con acceso</span>;
}

function TablaAccesos({ items, tipo }: { items: AccesoItem[]; tipo: 'estudiante' | 'supervisor' }) {
  if (items.length === 0) {
    return <div className="empty">No hay registros que coincidan con el filtro.</div>;
  }
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>{tipo === 'estudiante' ? 'Estudiante' : 'Supervisor'}</th>
            <th>Correo de acceso</th>
            {tipo === 'estudiante' && <th>Programa</th>}
            <th>Estado acceso</th>
            <th>Usuario vinculado</th>
            <th>AcciÃ³n</th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={`${i.tipo}-${i.id}`}>
              <td>
                <div style={{ fontWeight: 700 }}>{i.apellidos}, {i.nombres}</div>
                <div style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>
                  {i.codigo ? `CÃ³digo: ${i.codigo}` : ''}{i.codigo && i.dni ? ' Â· ' : ''}{i.dni ? `DNI: ${i.dni}` : ''}
                </div>
              </td>
              <td>
                <div style={{ fontWeight: 600 }}>{i.correo_acceso || 'â€”'}</div>
                {i.correo_registro && i.correo_registro !== i.correo_acceso && (
                  <div style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>Registro: {i.correo_registro}</div>
                )}
              </td>
              {tipo === 'estudiante' && <td style={{ fontSize: '1.08rem' }}>{i.programa || 'â€”'}</td>}
              <td><BadgeAcceso tiene={i.tiene_acceso} estado={i.user_estado} /></td>
              <td style={{ fontSize: '1.05rem', color: 'var(--text-secondary)' }}>
                {i.user_id ? (
                  <>
                    <div>ID usuario: {i.user_id}</div>
                    {i.user_roles && <div>Rol: {i.user_roles}</div>}
                  </>
                ) : 'â€”'}
              </td>
              <td>
                <Link href={i.ruta_editar} className="btn btn-outline btn-sm">
                  {i.tiene_acceso ? 'Editar / Cambiar contraseÃ±a' : 'Asignar credenciales'}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AccesosPage() {
  const { hasRole } = useAuth();
  const puedeVer = hasRole('admin', 'responsable_efsrt');
  const [data, setData] = useState<AccesosPanel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'estudiantes' | 'supervisores'>('estudiantes');
  const [filtro, setFiltro] = useState<'todos' | 'con' | 'sin'>('todos');
  const [q, setQ] = useState('');

  useEffect(() => {
    if (!puedeVer) { setLoading(false); return; }
    accesosApi.listar()
      .then(setData)
      .catch((e) => setError(e?.message || 'Error al cargar el panel de accesos.'))
      .finally(() => setLoading(false));
  }, [puedeVer]);

  const filtrar = (items: AccesoItem[]) => {
    const term = q.trim().toLowerCase();
    return items.filter((i) => {
      if (filtro === 'con' && !i.tiene_acceso) return false;
      if (filtro === 'sin' && i.tiene_acceso) return false;
      if (!term) return true;
      const hay = `${i.nombres} ${i.apellidos} ${i.codigo || ''} ${i.dni || ''} ${i.correo_acceso || ''} ${i.correo_registro || ''} ${i.programa || ''}`.toLowerCase();
      return hay.includes(term);
    });
  };

  const estudiantes = useMemo(() => filtrar(data?.estudiantes || []), [data, filtro, q]);
  const supervisores = useMemo(() => filtrar(data?.supervisores || []), [data, filtro, q]);

  if (!puedeVer) {
    return (
      <div className="card" style={{ maxWidth: 720 }}>
        <div className="empty">
          <div style={{ fontWeight: 750, color: 'var(--text-primary)', marginBottom: '.35rem' }}>Acceso restringido</div>
          <div>Solo el administrador o responsable EFSRT puede ver el panel de accesos y credenciales.</div>
        </div>
      </div>
    );
  }

  if (loading) return <div className="loading">Cargando panel de accesos...</div>;

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1>Accesos y credenciales</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '.3rem', fontSize: '1.13rem' }}>
            Panel de control para ver el estado de acceso al sistema de estudiantes y supervisores. Las contraseÃ±as no se muestran (estÃ¡n protegidas); puedes <strong>asignarlas o cambiarlas</strong> desde â€œEditar / Asignar credencialesâ€.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data?.resumen && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '.75rem', marginBottom: '1rem' }}>
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '1.01rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Estudiantes con acceso</div>
            <div style={{ fontSize: '1.94rem', fontWeight: 800, color: 'var(--c-blue)' }}>{data.resumen.estudiantes_con_acceso}<span style={{ fontSize: '1.11rem', color: 'var(--text-secondary)', fontWeight: 600 }}> / {data.resumen.estudiantes_total}</span></div>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '1.01rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Estudiantes sin acceso</div>
            <div style={{ fontSize: '1.94rem', fontWeight: 800, color: data.resumen.estudiantes_sin_acceso ? 'var(--c-red)' : 'var(--c-green)' }}>{data.resumen.estudiantes_sin_acceso}</div>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '1.01rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Supervisores con acceso</div>
            <div style={{ fontSize: '1.94rem', fontWeight: 800, color: 'var(--c-blue)' }}>{data.resumen.supervisores_con_acceso}<span style={{ fontSize: '1.11rem', color: 'var(--text-secondary)', fontWeight: 600 }}> / {data.resumen.supervisores_total}</span></div>
          </div>
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ fontSize: '1.01rem', color: 'var(--text-secondary)', fontWeight: 700, textTransform: 'uppercase' }}>Supervisores sin acceso</div>
            <div style={{ fontSize: '1.94rem', fontWeight: 800, color: data.resumen.supervisores_sin_acceso ? 'var(--c-red)' : 'var(--c-green)' }}>{data.resumen.supervisores_sin_acceso}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1rem' }}>
          <button type="button" className={`btn btn-sm ${tab === 'estudiantes' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('estudiantes')}>
            Estudiantes ({data?.estudiantes.length ?? 0})
          </button>
          <button type="button" className={`btn btn-sm ${tab === 'supervisores' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setTab('supervisores')}>
            Supervisores ({data?.supervisores.length ?? 0})
          </button>
          <div style={{ flex: 1 }} />
          <select className="form-input" style={{ width: 'auto', minWidth: 170 }} value={filtro} onChange={(e) => setFiltro(e.target.value as any)} aria-label="Filtrar por acceso">
            <option value="todos">Todos</option>
            <option value="con">Con acceso</option>
            <option value="sin">Sin acceso</option>
          </select>
          <input className="form-input" style={{ width: 'auto', minWidth: 220, flex: '1 1 220px' }} placeholder="Buscar por nombre, cÃ³digo, DNI o correo" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div className="alert alert-info" style={{ marginBottom: '1rem', padding: '.65rem .8rem', fontSize: '1.05rem' }}>
          Por seguridad, las contraseÃ±as no se pueden visualizar. Para entregar acceso, usa <strong>Asignar credenciales</strong>; para cambiarla, usa <strong>Editar / Cambiar contraseÃ±a</strong> y define una nueva contraseÃ±a.
        </div>

        {tab === 'estudiantes' ? (
          <TablaAccesos items={estudiantes} tipo="estudiante" />
        ) : (
          <TablaAccesos items={supervisores} tipo="supervisor" />
        )}
      </div>
    </div>
  );
}
