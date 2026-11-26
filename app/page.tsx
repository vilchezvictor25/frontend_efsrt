'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { efsrtApi } from '@/lib/api';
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
    e.stopPropagation();
    if (!email || !password) {
      setError('Ingresa email y contraseña');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await login(email, password);
      router.push('/');
    } catch (err: any) {
      const msg = err?.message || 'Credenciales incorrectas';
      setError(msg);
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
              }}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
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
        <div style={{ marginTop: '1rem', textAlign: 'center' }}>
          <Link
            href="/forgot-password"
            style={{ color: 'var(--accent-light)', fontSize: '1.01rem', textDecoration: 'none' }}
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
        <p style={{ marginTop: '1rem', fontSize: '.9rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
          Acceso con credenciales institucionales asignadas. Si es tu primer ingreso, cambia tu contraseña después de entrar.
        </p>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user, hasRole } = useAuth();
  const esEstudiante = hasRole('estudiante') && !hasRole('admin', 'supervisor', 'responsable_efsrt');
  const [avisos, setAvisos] = useState<any>(null);

  useEffect(() => {
    if (!esEstudiante && hasRole('admin', 'supervisor', 'responsable_efsrt')) {
      efsrtApi.avisos().then(setAvisos).catch(() => setAvisos(null));
    }
  }, [esEstudiante, hasRole]);

  const allCards = [
    {
      href: '/documentos',
      title: 'Seguimiento de Prácticas EFSRT',
      desc: 'Revisa tu línea de tiempo, estado de prácticas, módulos formativos y documentos/requisitos.',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      color: 'blue',
      roles: ['estudiante'],
      primary: true,
    },
    {
      href: '/documentos',
      title: 'Expedientes de Alumnos',
      desc: 'Revisión de expedientes, evaluación de requisitos y calificación de actas finales.',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
      color: 'blue',
      roles: ['admin', 'supervisor', 'responsable_efsrt'],
    },
    {
      href: '/empresas',
      title: 'Empresas & Convenios',
      desc: 'Directorio de empresas y estado de convenios institucionales.',
      icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5',
      color: 'blue',
      roles: ['admin', 'supervisor', 'responsable_efsrt'],
    },
    {
      href: '/modulos',
      title: 'Módulos y Líneas',
      desc: 'Horas/créditos por módulo y administración de líneas de práctica.',
      icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
      color: 'blue',
      roles: ['admin', 'supervisor', 'responsable_efsrt'],
    },
    {
      href: '/estadisticas',
      title: 'Estadísticas EFSRT',
      desc: 'Indicadores por programa de estudios, estado de prácticas y módulos.',
      icon: 'M3 3v18h18M7 15l4-4 3 3 5-6',
      color: 'blue',
      roles: ['admin', 'supervisor', 'responsable_efsrt'],
    },
    {
      href: '/estudiantes',
      title: 'Padrón de Estudiantes',
      desc: 'Registro académico, programa y avance de semestre.',
      icon: 'M12 4.354a4 4 0 110 7.292 4 4 0 010-7.292zM15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
      color: 'blue',
      roles: ['admin', 'supervisor', 'responsable_efsrt'],
    },
    {
      href: '/supervisor',
      title: 'Supervisores y Asignación',
      desc: 'Asignación de docentes supervisores por módulo y periodo.',
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      color: 'blue',
      roles: ['admin', 'responsable_efsrt'],
    },
    {
      href: '/accesos',
      title: 'Accesos y Credenciales',
      desc: 'Panel para ver y asignar correos/contraseñas de acceso de estudiantes y supervisores.',
      icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z',
      color: 'blue',
      roles: ['admin', 'responsable_efsrt'],
    },
    {
      href: '/carreras',
      title: 'Programas de Estudio',
      desc: 'Gestión de programas EFSRT y módulos formativos (3 a 5).',
      icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
      color: 'blue',
      roles: ['admin', 'responsable_efsrt'],
    },
  ];

  const cards = allCards.filter((c) => hasRole(...c.roles));

  if (esEstudiante) {
    const track = cards.find((c) => c.primary) || cards[0];
    return (
      <div>
        <div className="page-header" style={{ alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h1>Mi seguimiento de prácticas</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '.3rem', fontSize: '1.06rem' }}>
              Bienvenido, <strong style={{ color: 'var(--text-primary)' }}>{user?.name}</strong>. Aquí puedes ver el estado y avance de tus prácticas EFSRT.
            </p>
          </div>
        </div>
        {track && (
          <Link href={track.href} className="home-card primary" style={{ textDecoration: 'none', color: 'inherit', display: 'block', maxWidth: 760, padding: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <div className="home-card-icon blue" style={{ width: 54, height: 54, marginBottom: 0, flexShrink: 0 }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d={track.icon} />
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 220 }}>
                <h2 style={{ fontSize: '1.3rem', marginBottom: '.3rem' }}>{track.title}</h2>
                <p style={{ fontSize: '1.03rem', marginBottom: '.9rem' }}>{track.desc}</p>
                <span className="btn btn-primary btn-sm">Ver seguimiento</span>
              </div>
            </div>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header" style={{ alignItems: 'flex-start' }}>
        <div>
          <h1>Panel de control</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '.3rem', fontSize: '1.03rem' }}>
            Bienvenido, <strong style={{ color: 'var(--text-primary)' }}>{user?.name}</strong>. Accesos según tu rol.
          </p>
        </div>
      </div>

      {avisos?.pendientes_revision?.total > 0 && (
        <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '.15rem' }}>Revisiones pendientes</div>
          <div style={{ fontSize: '1.03rem' }}>
            Tienes <strong>{avisos.pendientes_revision.total}</strong> evidencia(s) entregada(s) por alumnos pendiente(s) de revisión
            {avisos.pendientes_revision.carpetas ? <> en <strong>{avisos.pendientes_revision.carpetas}</strong> carpeta(s)</> : null}.
          </div>
          <div style={{ marginTop: '.5rem' }}>
            <Link href="/documentos" className="btn btn-primary btn-sm">Ir a revisar expedientes</Link>
          </div>
        </div>
      )}

      {avisos?.carpetas_listas_cierre?.total > 0 && (
        <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 700, marginBottom: '.15rem' }}>Carpetas listas para cierre final</div>
          <div style={{ fontSize: '1.03rem' }}>
            Hay <strong>{avisos.carpetas_listas_cierre.total}</strong> carpeta(s) con todos los documentos obligatorios aprobados por el supervisor, pendiente(s) de acta/cierre final.
          </div>
          <div style={{ marginTop: '.5rem' }}>
            <Link href="/documentos" className="btn btn-primary btn-sm">Ver expedientes</Link>
          </div>
        </div>
      )}

      <div className="home-cards">
        {cards.map((card) => (
          <Link
            key={`${card.href}-${card.title}`}
            href={card.href}
            className={`home-card ${card.primary ? 'primary' : ''}`}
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
