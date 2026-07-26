'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { documentosApi, Documento } from '@/lib/api';

export default function EditarDocumento() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [form, setForm] = useState<Documento>({ titulo: '', descripcion: '', archivo_url: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { documentosApi.obtener(id).then(setForm).catch(() => setError('Error')); }, [id]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setGuardando(true); await documentosApi.actualizar(id, form); router.push('/documentos'); } catch { setError('Error'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Editar Documento</h1><Link href="/documentos" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Título</label><input name="titulo" type="text" className="form-input" value={form.titulo} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Descripción</label><textarea name="descripcion" className="form-textarea" value={form.descripcion} onChange={handleChange} rows={3} /></div>
          <div className="form-group"><label className="form-label">URL Archivo</label><input name="archivo_url" type="text" className="form-input" value={form.archivo_url} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/documentos" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
