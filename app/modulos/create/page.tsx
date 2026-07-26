'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { modulosApi } from '@/lib/api';

export default function CrearModulo() {
  const router = useRouter();
  const [form, setForm] = useState({ id_estudiante: '', numero_modulo: '1', nombre_modulo: '', nota_final: '', fecha_inicio: '', fecha_fin: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre_modulo.trim()) { setError('Nombre es obligatorio'); return; }
    try {
      setGuardando(true);
      await modulosApi.crear({ ...form, id_estudiante: form.id_estudiante ? Number(form.id_estudiante) : undefined, numero_modulo: Number(form.numero_modulo) });
      router.push('/modulos');
    } catch { setError('Error al crear'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Nuevo Módulo</h1><Link href="/modulos" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Estudiante ID</label><input name="id_estudiante" type="number" className="form-input" value={form.id_estudiante} onChange={handleChange} placeholder="ID del estudiante" /></div>
          <div className="form-group"><label className="form-label">N° Módulo</label><select name="numero_modulo" className="form-input" value={form.numero_modulo} onChange={handleChange}><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></div>
          <div className="form-group"><label className="form-label">Nombre</label><input name="nombre_modulo" type="text" className="form-input" value={form.nombre_modulo} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Nota Final</label><input name="nota_final" type="text" className="form-input" value={form.nota_final} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Inicio</label><input name="fecha_inicio" type="date" className="form-input" value={form.fecha_inicio} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Fecha Fin</label><input name="fecha_fin" type="date" className="form-input" value={form.fecha_fin} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/modulos" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
