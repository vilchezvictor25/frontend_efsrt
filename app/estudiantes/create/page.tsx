'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { estudiantesApi } from '@/lib/api';

export default function CrearEstudiante() {
  const router = useRouter();
  const [form, setForm] = useState({ codigo_estudiante: '', nombres: '', apellidos: '', correo: '', telefono: '', dni: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombres.trim() || !form.apellidos.trim()) { setError('Nombres y apellidos son obligatorios'); return; }
    try { setGuardando(true); await estudiantesApi.crear(form); router.push('/estudiantes'); } catch { setError('Error al crear'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Nuevo Estudiante</h1><Link href="/estudiantes" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Código</label><input name="codigo_estudiante" type="text" className="form-input" value={form.codigo_estudiante} onChange={handleChange} placeholder="Código del estudiante" /></div>
          <div className="form-group"><label className="form-label">Nombres</label><input name="nombres" type="text" className="form-input" value={form.nombres} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Apellidos</label><input name="apellidos" type="text" className="form-input" value={form.apellidos} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Correo</label><input name="correo" type="email" className="form-input" value={form.correo} onChange={handleChange} placeholder="Correo electrónico" /></div>
          <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono" type="text" className="form-input" value={form.telefono} onChange={handleChange} placeholder="Teléfono" /></div>
          <div className="form-group"><label className="form-label">DNI</label><input name="dni" type="text" className="form-input" value={form.dni} onChange={handleChange} placeholder="DNI" /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/estudiantes" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
