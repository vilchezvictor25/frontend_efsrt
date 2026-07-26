'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { encargadosApi, Encargado } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EncargadosList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Encargado[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { encargadosApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await encargadosApi.eliminar(id); setItems(items.filter(i => i.id_encargado !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Encargados</h1>{hasRole('admin', 'supervisor') && <Link href="/encargados/create" className="btn btn-primary">Nuevo Encargado</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay encargados.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Código</th><th>Nombres</th><th>Apellidos</th><th>Correo</th><th>Empresa</th><th>Cargo</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_encargado}><td>{i.id_encargado}</td><td>{i.codigo_encargado}</td><td>{i.nombres}</td><td>{i.apellidos}</td><td>{i.correo || '-'}</td><td>{i.empresa || '-'}</td><td>{i.cargo || '-'}</td>
              <td><span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado}</span></td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/encargados/${i.id_encargado}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_encargado!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
