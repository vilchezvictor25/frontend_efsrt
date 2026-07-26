'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { estudiantesApi, Estudiante } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EstudiantesList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Estudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { estudiantesApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await estudiantesApi.eliminar(id); setItems(items.filter(i => i.id_estudiante !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Estudiantes</h1>{hasRole('admin', 'supervisor') && <Link href="/estudiantes/create" className="btn btn-primary">Nuevo Estudiante</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay estudiantes.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Código</th><th>Nombres</th><th>Apellidos</th><th>Correo</th><th>Teléfono</th><th>DNI</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_estudiante}><td>{i.id_estudiante}</td><td>{i.codigo_estudiante}</td><td>{i.nombres}</td><td>{i.apellidos}</td><td>{i.correo || '-'}</td><td>{i.telefono || '-'}</td><td>{i.dni || '-'}</td>
              <td><span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado}</span></td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/estudiantes/${i.id_estudiante}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_estudiante!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
