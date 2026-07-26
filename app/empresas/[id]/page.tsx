'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { empresasApi, Empresa } from '@/lib/api';

export default function EditarEmpresa() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [form, setForm] = useState<Empresa>({ ruc: '', razon_social: '', sector_economico: '', direccion: '', ciudad: '', telefono_empresa: '' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { empresasApi.obtener(id).then(setForm).catch(() => setError('Error')); }, [id]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setGuardando(true); await empresasApi.actualizar(id, form); router.push('/empresas'); } catch { setError('Error'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Editar Empresa</h1><Link href="/empresas" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">RUC</label><input name="ruc" type="text" className="form-input" value={form.ruc} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Razón Social</label><input name="razon_social" type="text" className="form-input" value={form.razon_social} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Sector Económico</label><input name="sector_economico" type="text" className="form-input" value={form.sector_economico} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Dirección</label><input name="direccion" type="text" className="form-input" value={form.direccion} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Ciudad</label><input name="ciudad" type="text" className="form-input" value={form.ciudad} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono_empresa" type="text" className="form-input" value={form.telefono_empresa} onChange={handleChange} /></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/empresas" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
