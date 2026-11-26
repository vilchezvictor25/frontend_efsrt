'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CambiarClavePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [form, setForm] = useState({ current_password: '', password: '', password_confirmation: '' });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [guardando, setGuardando] = useState(false);

  if (loading) return <div className="loading">Cargando...</div>;
  if (!user) {
    return (
      <div className="card" style={{ maxWidth: 520, margin: '2rem auto' }}>
        <div className="empty">Debes iniciar sesiÃ³n para cambiar tu contraseÃ±a.</div>
        <div style={{ textAlign: 'center' }}><Link href="/" className="btn btn-primary">Ir al inicio</Link></div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    if (error) setError('');
    if (ok) setOk('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.current_password || !form.password || !form.password_confirmation) {
      setError('Completa todos los campos.');
      return;
    }
    if (form.password !== form.password_confirmation) {
      setError('La confirmaciÃ³n de la nueva contraseÃ±a no coincide.');
      return;
    }
    try {
      setGuardando(true);
      setError('');
      const res = await authApi.changePassword(form);
      setOk(res?.message || 'ContraseÃ±a actualizada correctamente.');
      setForm({ current_password: '', password: '', password_confirmation: '' });
    } catch (err: any) {
      setError(err.message || 'No se pudo actualizar la contraseÃ±a.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Cambiar contraseÃ±a</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.11rem', marginTop: '.2rem' }}>
            Actualiza tu clave de acceso. Se recomienda cambiar la contraseÃ±a asignada en tu primer ingreso.
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={() => router.back()}>Volver</button>
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {ok && <div className="alert alert-success">{ok}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">ContraseÃ±a actual</label>
            <input name="current_password" type="password" className="form-input" value={form.current_password} onChange={handleChange} autoComplete="current-password" required />
          </div>
          <div className="form-group">
            <label className="form-label">Nueva contraseÃ±a</label>
            <input name="password" type="password" className="form-input" value={form.password} onChange={handleChange} autoComplete="new-password" minLength={8} required />
            <div style={{ color: 'var(--text-secondary)', fontSize: '1.01rem', marginTop: '.25rem' }}>MÃ­nimo 8 caracteres.</div>
          </div>
          <div className="form-group">
            <label className="form-label">Confirmar nueva contraseÃ±a</label>
            <input name="password_confirmation" type="password" className="form-input" value={form.password_confirmation} onChange={handleChange} autoComplete="new-password" minLength={8} required />
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Actualizar contraseÃ±a'}</button>
            <Link href="/" className="btn btn-outline">Cancelar</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
