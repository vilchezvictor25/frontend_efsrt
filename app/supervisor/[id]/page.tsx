'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { supervisoresApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EditarSupervisor() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'responsable_efsrt', 'supervisor');
  const [form, setForm] = useState<any>({ codigo_supervisor: '', nombres: '', apellidos: '', correo: '', password_acceso: '', telefono: '', dni: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [credenciales, setCredenciales] = useState<{ email: string; clave_inicial: string; nota?: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supervisoresApi.obtener(id)
      .then((s) => setForm({ ...s, password_acceso: '' }))
      .catch(() => setError('Error al cargar supervisor'))
      .finally(() => setCargando(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm((prev: any) => ({ ...prev, [e.target.name]: e.target.value }));

  if (cargando) return <div className="loading">Cargando supervisor...</div>;
  if (!puedeGestionar) return <div className="card"><div className="empty">No tienes permisos para editar supervisores.</div></div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (String(form.password_acceso || '').trim() && String(form.password_acceso).trim().length < 8) {
      setError('Si asignas una nueva contraseña, debe tener al menos 8 caracteres.');
      return;
    }
    try {
      setGuardando(true);
      setError(''); setOk(''); setCredenciales(null);
      const payload: any = { ...form };
      if (!String(form.password_acceso || '').trim()) delete payload.password_acceso;
      const res: any = await supervisoresApi.actualizar(id, payload);
      if (res?.credenciales_acceso) {
        setCredenciales(res.credenciales_acceso);
        setOk(res?.mensaje || 'Actualizado. Se asignaron/actualizaron credenciales de acceso.');
        setForm((f: any) => ({ ...f, password_acceso: '' }));
      } else {
        router.push('/supervisor');
      }
    } catch (err: any) { setError(err.message || 'Error al actualizar supervisor'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Editar Supervisor / Docente</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>Actualiza datos y, si es necesario, asigna o cambia el correo/contraseña de acceso al sistema.</p>
        </div>
        <Link href="/supervisor" className="btn btn-outline">Volver</Link>
      </div>
      <div className="card" style={{ maxWidth: 860 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {ok && <div className="alert alert-success">{ok}</div>}
        {credenciales && (
          <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
            <div style={{ fontWeight: 800, marginBottom: '.25rem' }}>Credenciales de acceso</div>
            <div style={{ fontSize: '1.01rem' }}>Correo: <strong>{credenciales.email}</strong></div>
            <div style={{ fontSize: '1.01rem' }}>Contraseña asignada: <strong style={{ fontFamily: 'monospace' }}>{credenciales.clave_inicial}</strong></div>
            <div style={{ fontSize: '.94rem', marginTop: '.35rem', color: 'var(--text-secondary)' }}>{credenciales.nota}</div>
            <div style={{ marginTop: '.75rem' }}><button type="button" className="btn btn-primary btn-sm" onClick={() => router.push('/supervisor')}>Volver a supervisores</button></div>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
            <div className="form-group"><label className="form-label">Código</label><input name="codigo_supervisor" type="text" className="form-input" value={form.codigo_supervisor || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">DNI</label><input name="dni" type="text" className="form-input" value={form.dni || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Nombres *</label><input name="nombres" type="text" className="form-input" value={form.nombres || ''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Apellidos *</label><input name="apellidos" type="text" className="form-input" value={form.apellidos || ''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Correo de acceso (admin)</label><input name="correo" type="email" className="form-input" value={form.correo || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Nueva contraseña de acceso (opcional)</label><input name="password_acceso" type="text" className="form-input" value={form.password_acceso || ''} onChange={handleChange} placeholder="Dejar en blanco para no cambiar" autoComplete="new-password" /></div>
            <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono" type="text" className="form-input" value={form.telefono || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado || 'activo'} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '.92rem', marginTop: '.35rem' }}>Para crear acceso por primera vez en un registro con correo, asigna una nueva contraseña. Para solo cambiar la contraseña, completa ese campo y guarda.</p>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar cambios'}</button><Link href="/supervisor" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
