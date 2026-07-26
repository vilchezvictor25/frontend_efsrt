'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { carrerasApi, Carrera } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CarrerasList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Carrera[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { carrerasApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await carrerasApi.eliminar(id); setItems(items.filter(i => i.id_carrera !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Carreras</h1>{hasRole('admin', 'supervisor') && <Link href="/carreras/create" className="btn btn-primary">Nueva Carrera</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay carreras.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Nombre</th><th>Duración</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_carrera}><td>{i.id_carrera}</td><td>{i.nombre_carrera}</td><td>{i.duracion}</td>
              <td><span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado}</span></td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/carreras/${i.id_carrera}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_carrera!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
