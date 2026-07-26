'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supervisoresApi, Supervisor } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function SupervisoresList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Supervisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { supervisoresApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await supervisoresApi.eliminar(id); setItems(items.filter(i => i.id_supervisor !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Supervisores</h1>{hasRole('admin', 'supervisor') && <Link href="/supervisor/create" className="btn btn-primary">Nuevo Supervisor</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay supervisores.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Código</th><th>Nombres</th><th>Apellidos</th><th>Correo</th><th>DNI</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_supervisor}><td>{i.id_supervisor}</td><td>{i.codigo_supervisor}</td><td>{i.nombres}</td><td>{i.apellidos}</td><td>{i.correo || '-'}</td><td>{i.dni || '-'}</td>
              <td><span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado}</span></td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/supervisor/${i.id_supervisor}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_supervisor!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
