'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { carrerasApi, Carrera } from '@/lib/api';

export default function EditarCarrera() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [form, setForm] = useState<Carrera>({ nombre_carrera: '', duracion: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { carrerasApi.obtener(id).then(setForm).catch(() => setError('Error')); }, [id]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setGuardando(true); await carrerasApi.actualizar(id, form); router.push('/carreras'); } catch { setError('Error'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Editar Carrera</h1><Link href="/carreras" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Nombre</label><input name="nombre_carrera" type="text" className="form-input" value={form.nombre_carrera} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Duración</label><input name="duracion" type="text" className="form-input" value={form.duracion} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/carreras" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
