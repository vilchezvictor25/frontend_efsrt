'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function ProgramasEstudioList() {
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'responsable_efsrt');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      setLoading(true);
      const d = await efsrtApi.listarProgramas();
      setItems(Array.isArray(d) ? d : []);
      setError('');
    } catch (e: any) { setError(e.message || 'Error al cargar programas de estudio'); }
    finally { setLoading(false); }
  };

  useEffect(() => { cargar(); }, []);

  const desactivar = async (prog: any) => {
    if (!confirm(`¿Cambiar estado de "${prog.nombre}"?`)) return;
    try {
      await efsrtApi.actualizarPrograma(prog.id_programa, { estado: prog.estado === 'activo' ? 'inactivo' : 'activo' });
      await cargar();
    } catch (e: any) { alert(e.message || 'Error al actualizar'); }
  };

  if (loading) return <div className="loading">Cargando programas de estudio...</div>;
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Programas de Estudio</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem', marginTop: '.2rem' }}>
            Gestiona programas EFSRT y sus módulos formativos. Cada programa puede tener de 3 a 5 módulos.
          </p>
        </div>
        {puedeGestionar && <Link href="/carreras/create" className="btn btn-primary">Nuevo Programa</Link>}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? (
        <div className="card"><div className="empty">No hay programas de estudio registrados.</div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.map((p) => {
            const plan = p.planes?.find((x: any) => x.activo) || p.planes?.[0];
            const modulos = plan?.modulos || [];
            return (
              <div key={p.id_programa} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-outline">{p.codigo}</span>
                      <h2 style={{ fontSize: '1.21rem', fontWeight: 800, color: 'var(--text-primary)' }}>{p.nombre}</h2>
                      <span className={`badge ${p.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{p.estado}</span>
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '.96rem', marginTop: '.3rem' }}>
                      {p.nivel || 'Profesional Técnico'} · {p.duracion_semestres || 6} semestres · {modulos.length} módulo(s) formativo(s)
                      {plan ? ` · Plan: ${plan.nombre} (${plan.anio_vigencia})` : ''}
                    </div>
                    {modulos.length > 0 && (
                      <div style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', marginTop: '.6rem' }}>
                        {modulos.map((m: any) => (
                          <span key={m.id_modulo} className="badge badge-info" title={m.nombre_modulo}>
                            M{m.numero_modulo}: {m.horas_requeridas}h / {m.creditos} cr.
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  {puedeGestionar && (
                    <div className="actions">
                      <Link href={`/carreras/${p.id_programa}`} className="btn btn-outline btn-sm">Editar / Módulos</Link>
                      <button className="btn btn-outline btn-sm" onClick={() => desactivar(p)}>{p.estado === 'activo' ? 'Desactivar' : 'Activar'}</button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
