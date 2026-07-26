'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { carpetasApi } from '@/lib/api';

export default function CrearCarpeta() {
  const router = useRouter();
  const [form, setForm] = useState({ id_documento: '', id_supervisor: '', horas_acumuladas: '0', horas_requeridas: '0', fecha_inicio_practicas: '', fecha_fin_practicas: '', estado_general: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGuardando(true);
      await carpetasApi.crear({ ...form, horas_acumuladas: Number(form.horas_acumuladas), horas_requeridas: Number(form.horas_requeridas), id_documento: form.id_documento ? Number(form.id_documento) : undefined, id_supervisor: form.id_supervisor ? Number(form.id_supervisor) : undefined });
      router.push('/carpetas');
    } catch { setError('Error al crear'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Nueva Carpeta</h1><Link href="/carpetas" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Documento ID</label><input name="id_documento" type="number" className="form-input" value={form.id_documento} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Supervisor ID</label><input name="id_supervisor" type="number" className="form-input" value={form.id_supervisor} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Horas Acumuladas</label><input name="horas_acumuladas" type="number" className="form-input" value={form.horas_acumuladas} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Horas Requeridas</label><input name="horas_requeridas" type="number" className="form-input" value={form.horas_requeridas} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Inicio</label><input name="fecha_inicio_practicas" type="date" className="form-input" value={form.fecha_inicio_practicas} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Fin</label><input name="fecha_fin_practicas" type="date" className="form-input" value={form.fecha_fin_practicas} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado_general" className="form-input" value={form.estado_general} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/carpetas" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
