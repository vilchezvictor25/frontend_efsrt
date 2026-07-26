'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { modulosApi, Modulo } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const modulosInfo = [
  { numero: 1, titulo: 'Módulo 1', desc: 'Fundamentos de desarrollo web, HTML, CSS y diseño responsive.', color: 'blue' },
  { numero: 2, titulo: 'Módulo 2', desc: 'Programación frontend con JavaScript, frameworks y librerías modernas.', color: 'purple' },
  { numero: 3, titulo: 'Módulo 3', desc: 'Desarrollo backend, bases de datos y despliegue de aplicaciones.', color: 'cyan' },
];

export default function ModulosList() {
  const { hasRole } = useAuth();
  const [modulos, setModulos] = useState<Modulo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    modulosApi.listar().then(d => setModulos(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false));
  }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar este módulo?')) return;
    try { await modulosApi.eliminar(id); setModulos(modulos.filter(m => m.id_modulo !== id)); } catch { setError('Error al eliminar'); }
  };

  if (loading) return <div className="loading">Cargando módulos...</div>;

  if (hasRole('estudiante')) {
    return (
      <div>
        <div className="page-header"><h1>Mis Módulos</h1></div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="home-cards">
          {modulosInfo.map((m) => {
            const md = modulos.find(x => x.numero_modulo === m.numero);
            return (
              <div key={m.numero} className="home-card" style={{ cursor: 'default' }}>
                <div className={`home-card-icon ${m.color}`}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </div>
                <h2>{m.titulo}</h2>
                <p>{m.desc}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  {md ? (
                    <span className={`badge ${md.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{md.estado === 'activo' ? 'Activo' : 'Inactivo'}</span>
                  ) : (
                    <span className="badge badge-warning">Sin asignar</span>
                  )}
                  {md && <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Nota: {md.nota_final || '-'}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header"><h1>Módulos</h1><Link href="/modulos/create" className="btn btn-primary">Nuevo Módulo</Link></div>
      {error && <div className="alert alert-error">{error}</div>}
      {modulos.length === 0 ? <div className="card"><div className="empty">No hay módulos registrados.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Estudiante</th><th>N°</th><th>Nombre</th><th>Nota</th><th>Inicio</th><th>Fin</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{modulos.map(m => (
            <tr key={m.id_modulo}><td>{m.id_modulo}</td><td>{m.id_estudiante ?? '-'}</td><td>{m.numero_modulo}</td><td>{m.nombre_modulo}</td><td>{m.nota_final || '-'}</td><td>{m.fecha_inicio || '-'}</td><td>{m.fecha_fin || '-'}</td>
              <td><span className={`badge ${m.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{m.estado === 'activo' ? 'Activo' : 'Inactivo'}</span></td>
              <td><div className="actions"><Link href={`/modulos/${m.id_modulo}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(m.id_modulo!)}>Eliminar</button></div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
