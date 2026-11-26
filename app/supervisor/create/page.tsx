'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supervisoresApi } from '@/lib/api';

export default function CrearSupervisor() {
  const router = useRouter();
  const [form, setForm] = useState({ codigo_supervisor: '', nombres: '', apellidos: '', correo: '', password_acceso: '', telefono: '', dni: '', estado: 'activo' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [credenciales, setCredenciales] = useState<{ email: string; clave_inicial: string; nota?: string } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombres.trim() || !form.apellidos.trim()) { setError('Nombres y apellidos son obligatorios'); return; }
    if (form.correo.trim() && form.password_acceso.trim().length < 8) { setError('Asigna una contraseña de acceso de al menos 8 caracteres para el correo del supervisor.'); return; }
    try {
      setGuardando(true);
      const res: any = await supervisoresApi.crear({ ...form, password_acceso: form.correo.trim() ? form.password_acceso : undefined });
      if (res?.credenciales_acceso) {
        setCredenciales(res.credenciales_acceso);
        setError('');
      } else {
        router.push('/supervisor');
      }
    } catch (err: any) { setError(err.message || 'Error al crear supervisor'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><h1>Nuevo Supervisor / Docente</h1><Link href="/supervisor" className="btn btn-outline">Volver</Link></div>
      <div className="card" style={{ maxWidth: 760 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {credenciales && (
          <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
            <div style={{ fontWeight: 800, marginBottom: '.25rem' }}>Supervisor registrado y acceso creado</div>
            <div style={{ fontSize: '1.01rem' }}>Correo: <strong>{credenciales.email}</strong></div>
            <div style={{ fontSize: '1.01rem' }}>Contraseña inicial: <strong style={{ fontFamily: 'monospace' }}>{credenciales.clave_inicial}</strong></div>
            <div style={{ fontSize: '.94rem', marginTop: '.35rem', color: 'var(--text-secondary)' }}>{credenciales.nota || 'Debe cambiar su contraseña después del primer acceso.'}</div>
            <div style={{ marginTop: '.75rem' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => router.push('/supervisor')}>Continuar a supervisores</button>
            </div>
          </div>
        )}
        {!credenciales && (
          <form onSubmit={handleSubmit}>
            <p style={{ color: 'var(--text-secondary)', fontSize: '.96rem', marginBottom: '1rem' }}>El administrador asigna el <strong>correo</strong> y la <strong>contraseña</strong> de acceso para que el supervisor pueda ingresar al sistema. El supervisor podrá cambiar su contraseña después.</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
              <div className="form-group"><label className="form-label">Código</label><input name="codigo_supervisor" type="text" className="form-input" value={form.codigo_supervisor} onChange={handleChange} /></div>
              <div className="form-group"><label className="form-label">DNI</label><input name="dni" type="text" className="form-input" value={form.dni} onChange={handleChange} /></div>
              <div className="form-group"><label className="form-label">Nombres *</label><input name="nombres" type="text" className="form-input" value={form.nombres} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Apellidos *</label><input name="apellidos" type="text" className="form-input" value={form.apellidos} onChange={handleChange} required /></div>
              <div className="form-group"><label className="form-label">Correo de acceso (asignado por admin)</label><input name="correo" type="email" className="form-input" value={form.correo} onChange={handleChange} placeholder="correo@ejemplo.com" /></div>
              <div className="form-group"><label className="form-label">Contraseña de acceso (asignada por admin)</label><input name="password_acceso" type="text" className="form-input" value={form.password_acceso} onChange={handleChange} placeholder="Mínimo 8 caracteres" autoComplete="new-password" /></div>
              <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono" type="text" className="form-input" value={form.telefono} onChange={handleChange} /></div>
              <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
            </div>
            <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar'}</button><Link href="/supervisor" className="btn btn-outline">Cancelar</Link></div>
          </form>
        )}
      </div>
    </div>
  );
}
