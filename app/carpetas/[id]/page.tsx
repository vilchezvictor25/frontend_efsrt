'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { carpetasApi, Carpeta } from '@/lib/api';

export default function EditarCarpeta() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [form, setForm] = useState<Carpeta>({ horas_acumuladas: 0, horas_requeridas: 0, fecha_inicio_practicas: '', fecha_fin_practicas: '', estado_general: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { carpetasApi.obtener(id).then(setForm).catch(() => setError('Error')); }, [id]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setGuardando(true); await carpetasApi.actualizar(id, form); router.push('/carpetas'); } catch { setError('Error'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Editar Carpeta</h1><Link href="/carpetas" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Horas Acumuladas</label><input name="horas_acumuladas" type="number" className="form-input" value={form.horas_acumuladas} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Horas Requeridas</label><input name="horas_requeridas" type="number" className="form-input" value={form.horas_requeridas} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Inicio</label><input name="fecha_inicio_practicas" type="date" className="form-input" value={form.fecha_inicio_practicas || ''} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Fin</label><input name="fecha_fin_practicas" type="date" className="form-input" value={form.fecha_fin_practicas || ''} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado_general" className="form-input" value={form.estado_general} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/carpetas" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
