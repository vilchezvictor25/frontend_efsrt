'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Ingresa email y contraseña');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await login(email, password);
      router.push('/');
    } catch {
      setError('Credenciales incorrectas');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-logo">EFSRT</div>
        <h1 className="login-title">Sistema de Prácticas</h1>
        <p className="login-subtitle">Ingresa a tu cuenta para continuar</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <input
              type="email"
              className="form-input"
              placeholder="tu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
        <p style={{ marginTop: '1.5rem', fontSize: '.75rem', color: 'var(--text-secondary)' }}>
          Cuentas de prueba: admin@test.com / estudiante@test.com
        </p>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, hasRole } = useAuth();

  const allCards = [
    {
      href: '/modulos',
      title: 'Módulos',
      desc: 'Gestión de módulos formativos',
      icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
      color: 'blue',
      roles: ['admin', 'supervisor', 'estudiante']
    },
    {
      href: '/carreras',
      title: 'Carreras',
      desc: 'Programas académicos',
      icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
      color: 'cyan',
      roles: ['admin', 'supervisor', 'estudiante']
    },
    {
      href: '/estudiantes',
      title: 'Estudiantes',
      desc: 'Registro de estudiantes',
      icon: 'M12 4.354a4 4 0 110 7.292 4 4 0 010-7.292zM15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
      color: 'purple',
      roles: ['admin', 'supervisor', 'estudiante']
    },
    {
      href: '/carpetas',
      title: 'Carpetas',
      desc: 'Organización de documentos',
      icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z',
      color: 'cyan',
      roles: ['admin', 'supervisor', 'estudiante']
    },
    {
      href: '/documentos',
      title: 'Documentos',
      desc: 'Archivos y documentos',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      color: 'purple',
      roles: ['admin', 'supervisor', 'estudiante']
    },
    {
      href: '/empresas',
      title: 'Empresas',
      desc: 'Empresas colaboradoras',
      icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5',
      color: 'blue',
      roles: ['admin', 'supervisor', 'encargado']
    },
    {
      href: '/encargados',
      title: 'Encargados',
      desc: 'Personal de empresas',
      icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      color: 'purple',
      roles: ['admin', 'supervisor', 'encargado']
    },
    {
      href: '/supervisor',
      title: 'Supervisores',
      desc: 'Personal de supervisión',
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      color: 'blue',
      roles: ['admin', 'estudiante']
    }
  ];

  const cards = allCards.filter((c) => hasRole(...c.roles));

  return (
    <div>
      <div className="page-header">
        <h1>Panel de Control</h1>
        <span style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>
          Bienvenido, <strong style={{ color: 'var(--accent-light)' }}>{user?.name}</strong>
        </span>
      </div>
      <div className="home-cards">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="home-card"
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className={`home-card-icon ${card.color}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d={card.icon} />
              </svg>
            </div>
            <h2>{card.title}</h2>
            <p>{card.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Cargando...</div>;
  if (!user) return <LoginForm />;

  return <Dashboard />;
}
