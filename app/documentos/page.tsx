'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { documentosApi, Documento } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function DocumentosList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Documento[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { documentosApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await documentosApi.eliminar(id); setItems(items.filter(i => i.id_documento !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Documentos</h1>{hasRole('admin', 'supervisor') && <Link href="/documentos/create" className="btn btn-primary">Nuevo Documento</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay documentos.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Título</th><th>Descripción</th><th>Archivo</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_documento}><td>{i.id_documento}</td><td>{i.titulo}</td><td>{i.descripcion || '-'}</td><td>{i.archivo_url || '-'}</td>
              <td><span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado}</span></td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/documentos/${i.id_documento}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_documento!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
