'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '@/lib/auth-context';

const navItems = [
  { href: '/documentos', label: 'Seguimiento de Prácticas', roles: ['estudiante'], icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { href: '/documentos', label: 'Expedientes de Alumnos', roles: ['admin', 'supervisor', 'responsable_efsrt'], icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { href: '/empresas', label: 'Empresas & Convenios', roles: ['admin', 'supervisor', 'responsable_efsrt'], icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5' },
  { href: '/modulos', label: 'Módulos y Líneas', roles: ['admin', 'supervisor', 'responsable_efsrt'], icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
  { href: '/estadisticas', label: 'Estadísticas EFSRT', roles: ['admin', 'supervisor', 'responsable_efsrt'], icon: 'M3 3v18h18M7 15l4-4 3 3 5-6' },
  { href: '/estudiantes', label: 'Padrón de Estudiantes', roles: ['admin', 'supervisor', 'responsable_efsrt'], icon: 'M12 4.354a4 4 0 110 7.292 4 4 0 010-7.292zM15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  { href: '/supervisor', label: 'Supervisores y Asignación', roles: ['admin', 'responsable_efsrt'], icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
  { href: '/accesos', label: 'Accesos y Credenciales', roles: ['admin', 'responsable_efsrt'], icon: 'M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z' },
  { href: '/carreras', label: 'Programas de Estudio', roles: ['admin', 'responsable_efsrt'], icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  { href: '/carpetas', label: 'Carpetas de Prácticas', roles: ['admin', 'supervisor', 'responsable_efsrt'], icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z' },
];

export default function HeaderNav() {
  const { user, loading, logout, hasRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [theme, setTheme] = useState<'light' | 'night'>('light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('efsrt-theme');
      const t = saved === 'night' ? 'night' : 'light';
      setTheme(t);
      document.documentElement.dataset.theme = t;
    } catch {}
  }, []);

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const toggleTheme = () => {
    const next = theme === 'night' ? 'light' : 'night';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('efsrt-theme', next); } catch {}
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  if (loading) return null;

  const filtered = navItems.filter((item) => hasRole(...item.roles));

  const navLinks = (onNavigate?: () => void) => (
    <>
      {filtered.map((item) => (
        <Link
          key={`${item.href}-${item.label}`}
          href={item.href}
          className={`nav-item ${pathname === item.href ? 'active' : ''}`}
          onClick={onNavigate}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
          </svg>
          {item.label}
        </Link>
      ))}
    </>
  );

  const mobileUi = mounted ? createPortal(
    <>
      <header className="mobile-header">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(true)} aria-label="Abrir menú" style={{ padding: '.4rem' }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
        <div className="mobile-brand">EFSRT</div>
        <div style={{ display: 'flex', gap: '.35rem', alignItems: 'center' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={toggleTheme} title="Cambiar tema" aria-label="Cambiar tema" style={{ padding: '.4rem' }}>
            {theme === 'night' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3c.2 0 .4 0 .6.02A7 7 0 0 0 21 12.79z"/></svg>
            )}
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={handleLogout}>Salir</button>
        </div>
      </header>
      {menuOpen && (
        <div className="mobile-drawer-backdrop" onClick={() => setMenuOpen(false)}>
          <aside className="mobile-drawer" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.75rem' }}>
              <div>
                <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>EFSRT</div>
                <div style={{ fontSize: '.9rem', color: 'var(--text-secondary)' }}>{user?.name}</div>
              </div>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setMenuOpen(false)} aria-label="Cerrar menú" style={{ padding: '.4rem' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
              </button>
            </div>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>{navLinks(() => setMenuOpen(false))}</nav>
            <div style={{ marginTop: '.75rem', paddingTop: '.75rem', borderTop: '1px solid var(--border)' }}>
              <Link href="/cambiar-clave" className={`nav-item ${pathname === '/cambiar-clave' ? 'active' : ''}`} onClick={() => setMenuOpen(false)}>Cambiar contraseña</Link>
            </div>
          </aside>
        </div>
      )}
    </>,
    document.body
  ) : null;

  return (
    <>
      {mobileUi}
      <div className="brand">
        <div className="brand-icon">EFSRT</div>
        <div>
          <div className="brand-name">EFSRT</div>
          <div className="brand-sub">Sistema de Prácticas</div>
        </div>
      </div>

      <nav className="sidebar">{navLinks()}</nav>

      <div className="sidebar-footer" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '.6rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '.5rem' }}>
          <div className="user-info">
            <span className="user-name">{user?.name}</span>
            <span className="user-role">{user?.roles}</span>
          </div>
          <button onClick={handleLogout} className="btn btn-danger btn-sm">Salir</button>
        </div>
        <Link href="/cambiar-clave" className={`nav-item ${pathname === '/cambiar-clave' ? 'active' : ''}`} style={{ justifyContent: 'center', fontSize: '.95rem' }}>
          Cambiar contraseña
        </Link>
        <button type="button" onClick={toggleTheme} className="btn btn-outline btn-sm" style={{ width: '100%', justifyContent: 'center' }} title={theme === 'night' ? 'Cambiar a modo claro' : 'Cambiar a modo noche (azul empresarial)'}>
          {theme === 'night' ? 'Modo claro' : 'Modo noche azul'}
        </button>
      </div>
    </>
  );
}
