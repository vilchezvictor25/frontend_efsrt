'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { carpetasApi, Carpeta } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CarpetasList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Carpeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { carpetasApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await carpetasApi.eliminar(id); setItems(items.filter(i => i.id_carpeta !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Carpetas</h1>{hasRole('admin', 'supervisor') && <Link href="/carpetas/create" className="btn btn-primary">Nueva Carpeta</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay carpetas.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>Horas Acum.</th><th>Horas Req.</th><th>Inicio</th><th>Fin</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_carpeta}><td>{i.id_carpeta}</td><td>{i.horas_acumuladas}</td><td>{i.horas_requeridas}</td><td>{i.fecha_inicio_practicas || '-'}</td><td>{i.fecha_fin_practicas || '-'}</td>
              <td><span className={`badge ${i.estado_general === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado_general}</span></td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/carpetas/${i.id_carpeta}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_carpeta!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
