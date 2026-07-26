'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { encargadosApi, Encargado } from '@/lib/api';

export default function EditarEncargado() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const [form, setForm] = useState<Encargado>({ codigo_encargado: '', nombres: '', apellidos: '', correo: '', telefono: '', dni: '', empresa: '', cargo: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { encargadosApi.obtener(id).then(setForm).catch(() => setError('Error')); }, [id]);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try { setGuardando(true); await encargadosApi.actualizar(id, form); router.push('/encargados'); } catch { setError('Error'); } finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Editar Encargado</h1><Link href="/encargados" className="btn btn-outline">Volver</Link></div>
      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label className="form-label">Código</label><input name="codigo_encargado" type="text" className="form-input" value={form.codigo_encargado} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Nombres</label><input name="nombres" type="text" className="form-input" value={form.nombres} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Apellidos</label><input name="apellidos" type="text" className="form-input" value={form.apellidos} onChange={handleChange} required /></div>
          <div className="form-group"><label className="form-label">Correo</label><input name="correo" type="email" className="form-input" value={form.correo} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono" type="text" className="form-input" value={form.telefono} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">DNI</label><input name="dni" type="text" className="form-input" value={form.dni} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Empresa</label><input name="empresa" type="text" className="form-input" value={form.empresa} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Cargo</label><input name="cargo" type="text" className="form-input" value={form.cargo} onChange={handleChange} /></div>
          <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/encargados" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
