'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { carrerasApi } from '@/lib/api';

export default function CrearCarrera() {
  const router = useRouter();
  const [form, setForm] = useState({ nombre_carrera: '', duracion: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre_carrera.trim()) { setError('Nombre es obligatorio'); return; }
    try { setGuardando(true); await carrerasApi.crear(form); router.push('/carreras'); } catch { setError('Error al crear'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Nueva Carrera</h1><Link href="/carreras" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Nombre</label><input name="nombre_carrera" type="text" className="form-input" value={form.nombre_carrera} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Duración</label><input name="duracion" type="text" className="form-input" value={form.duracion} onChange={handleChange} placeholder="Ej: 4 años" /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/carreras" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
