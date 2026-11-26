'use client';

import { Fragment } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import HeaderNav from './HeaderNav';

function Layout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Cargando...</div>;
  if (!user) return <Fragment>{children}</Fragment>;

  return (
    <div className="app-layout">
      <div className="app-sidebar-shell">
        <HeaderNav />
      </div>
      <main className="main-content">{children}</main>
    </div>
  );
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <Layout>{children}</Layout>
    </AuthProvider>
  );
}
