'use client';

import { useState } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Ingresa tu correo electrónico');
      setMessage('');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setMessage('');

      const res = await fetch(`${API_URL}/api/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg =
          data?.message ||
          (Array.isArray(data?.errors?.email) ? data.errors.email[0] : '') ||
          (typeof data?.errors === 'string' ? data.errors : '') ||
          'No se pudo enviar el enlace de recuperación';
        setError(msg);
        return;
      }

      setMessage(
        data?.message ||
          'Se ha enviado un enlace de restablecimiento de contraseña a tu correo electrónico.'
      );
    } catch (err) {
      setError('Ocurrió un error al solicitar el restablecimiento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-logo">EFSRT</div>
        <h1 className="login-title">Recuperar contraseña</h1>
        <p className="login-subtitle">
          Ingresa tu correo electrónico para recibir un enlace de restablecimiento
        </p>
        {error && (
          <div className="alert alert-error" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
            <span style={{ flex: 1 }}>{error}</span>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Cerrar mensaje de error"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                fontSize: '1.21rem',
                lineHeight: 1,
                padding: '0 0.25rem',
              }}
            >
              ×
            </button>
          </div>
        )}
        {message && (
          <div className="alert alert-success" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.75rem' }}>
            <span style={{ flex: 1 }}>{message}</span>
            <button
              type="button"
              onClick={() => setMessage('')}
              aria-label="Cerrar mensaje"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                cursor: 'pointer',
                fontSize: '1.21rem',
                lineHeight: 1,
                padding: '0 0.25rem',
              }}
            >
              ×
            </button>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <input
              type="email"
              className="form-input"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
                if (message) setMessage('');
              }}
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Enviando...' : 'Enviar enlace'}
          </button>
        </form>
        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '1.01rem' }}>
          <Link href="/" style={{ color: 'var(--accent-light)', textDecoration: 'none' }}>
            Volver al inicio de sesión
          </Link>
        </p>
      </div>
    </div>
  );
}
