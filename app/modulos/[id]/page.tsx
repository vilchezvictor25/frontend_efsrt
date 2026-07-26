'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { modulosApi, Modulo } from '@/lib/api';

export default function EditarModulo() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [form, setForm] = useState<Modulo>({ numero_modulo: 1, nombre_modulo: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { modulosApi.obtener(id).then(setForm).catch(() => setError('Error')); }, [id]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setGuardando(true); await modulosApi.actualizar(id, form); router.push('/modulos'); } catch { setError('Error'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Editar Módulo</h1><Link href="/modulos" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Nombre</label><input name="nombre_modulo" type="text" className="form-input" value={form.nombre_modulo} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Número</label><input name="numero_modulo" type="number" className="form-input" value={form.numero_modulo} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Nota Final</label><input name="nota_final" type="number" className="form-input" value={form.nota_final || ''} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Inicio</label><input name="fecha_inicio" type="date" className="form-input" value={form.fecha_inicio || ''} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Fin</label><input name="fecha_fin" type="date" className="form-input" value={form.fecha_fin || ''} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/modulos" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
