'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { empresasApi, Empresa } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EmpresasList() {
  const { hasRole } = useAuth();
  const [items, setItems] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { empresasApi.listar().then(d => setItems(Array.isArray(d) ? d : [])).catch(() => setError('Error al cargar')).finally(() => setLoading(false)); }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar?')) return;
    try { await empresasApi.eliminar(id); setItems(items.filter(i => i.id_empresa !== id)); } catch { setError('Error'); }
  };

  if (loading) return <div className="loading">Cargando...</div>;
  return (
    <div>
      <div className="page-header"><h1>Empresas</h1>{hasRole('admin', 'supervisor') && <Link href="/empresas/create" className="btn btn-primary">Nueva Empresa</Link>}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? <div className="card"><div className="empty">No hay empresas.</div></div> : (
        <div className="card"><div className="table-wrapper"><table><thead><tr><th>ID</th><th>RUC</th><th>Razón Social</th><th>Sector</th><th>Ciudad</th><th>Teléfono</th><th>Acciones</th></tr></thead>
          <tbody>{items.map(i => (
            <tr key={i.id_empresa}><td>{i.id_empresa}</td><td>{i.ruc || '-'}</td><td>{i.razon_social || '-'}</td><td>{i.sector_economico || '-'}</td><td>{i.ciudad || '-'}</td><td>{i.telefono_empresa || '-'}</td>
              <td><div className="actions">{hasRole('admin', 'supervisor') && <><Link href={`/empresas/${i.id_empresa}`} className="btn btn-outline btn-sm">Editar</Link><button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_empresa!)}>Eliminar</button></>}</div></td></tr>
          ))}</tbody></table></div></div>
      )}
    </div>
  );
}
