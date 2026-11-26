'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

const rangos = ['I - II', 'III - IV', 'V - VI', 'VII - VIII', 'IX - X'];

export default function CrearPrograma() {
  const router = useRouter();
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'responsable_efsrt');
  const [form, setForm] = useState({ codigo: '', nombre: '', nivel: 'Profesional Técnico', duracion_semestres: '6', estado: 'activo', cantidad_modulos: '3', nombre_plan: 'Malla Curricular Modular', anio_vigencia: String(new Date().getFullYear()) });
  const [modulos, setModulos] = useState<any[]>([
    { nombre_modulo: 'Módulo Formativo 1', horas_requeridas: 240, creditos: 6, semestres_referenciales: 'I - II' },
    { nombre_modulo: 'Módulo Formativo 2', horas_requeridas: 240, creditos: 6, semestres_referenciales: 'III - IV' },
    { nombre_modulo: 'Módulo Formativo 3', horas_requeridas: 240, creditos: 6, semestres_referenciales: 'V - VI' },
  ]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const setCantidad = (n: number) => {
    const cant = Math.max(1, Math.min(5, n));
    setForm((f) => ({ ...f, cantidad_modulos: String(cant) }));
    setModulos((prev) => {
      const next = [...prev];
      while (next.length < cant) next.push({ nombre_modulo: `Módulo Formativo ${next.length + 1}`, horas_requeridas: 240, creditos: 6, semestres_referenciales: rangos[next.length] || '' });
      return next.slice(0, cant);
    });
  };

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    if (name === 'cantidad_modulos') return setCantidad(Number(value));
    setForm((f) => ({ ...f, [name]: value }));
  };
  const setModulo = (i: number, key: string, value: any) => setModulos((prev) => prev.map((m, idx) => idx === i ? { ...m, [key]: value } : m));

  if (!puedeGestionar) return <div className="card"><div className="empty">No tienes permisos para crear programas.</div></div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.codigo.trim() || !form.nombre.trim()) { setError('Código y nombre son obligatorios'); return; }
    try {
      setGuardando(true);
      await efsrtApi.crearPrograma({ ...form, duracion_semestres: Number(form.duracion_semestres), cantidad_modulos: Number(form.cantidad_modulos), modulos: modulos.map(m => ({ ...m, horas_requeridas: Number(m.horas_requeridas), creditos: Number(m.creditos) })) });
      router.push('/carreras');
    } catch (err: any) { setError(err.message || 'Error al crear programa'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><div><h1>Nuevo Programa de Estudio</h1><p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>Define el programa y sus módulos formativos (3 a 5 módulos).</p></div><Link href="/carreras" className="btn btn-outline">Volver</Link></div>
      <div className="card" style={{ maxWidth: 980 }}>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
            <div className="form-group"><label className="form-label">Código *</label><input name="codigo" className="form-input" value={form.codigo} onChange={handleChange} placeholder="Ej. DPW" required /></div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}><label className="form-label">Nombre del programa *</label><input name="nombre" className="form-input" value={form.nombre} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Nivel</label><input name="nivel" className="form-input" value={form.nivel} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Duración (semestres)</label><input name="duracion_semestres" type="number" min={1} className="form-input" value={form.duracion_semestres} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Cantidad de módulos (3–5)</label><select name="cantidad_modulos" className="form-input" value={form.cantidad_modulos} onChange={handleChange}>{[1,2,3,4,5].map(n => <option key={n} value={n}>{n} módulo(s)</option>)}</select></div>
            <div className="form-group"><label className="form-label">Nombre del plan</label><input name="nombre_plan" className="form-input" value={form.nombre_plan} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Año vigencia</label><input name="anio_vigencia" className="form-input" value={form.anio_vigencia} onChange={handleChange} /></div>
          </div>

          <h3 style={{ fontSize: '1.1rem', fontWeight: 750, margin: '1rem 0 .5rem' }}>Módulos formativos</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '.94rem', marginBottom: '.75rem' }}>Configura nombre, horas y créditos. Podrás editar líneas de práctica después en “Módulos y Líneas”.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            {modulos.map((m, i) => (
              <div key={i} className="card" style={{ background: 'var(--c-surface-2)' }}>
                <div style={{ fontWeight: 750, marginBottom: '.5rem', color: 'var(--accent)' }}>Módulo {i + 1}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '.6rem' }}>
                  <div className="form-group" style={{ gridColumn: 'span 2', marginBottom: 0 }}><label className="form-label">Nombre</label><input className="form-input" value={m.nombre_modulo} onChange={e => setModulo(i,'nombre_modulo',e.target.value)} /></div>
                  <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Horas</label><input type="number" min={1} className="form-input" value={m.horas_requeridas} onChange={e => setModulo(i,'horas_requeridas',e.target.value)} /></div>
                  <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Créditos</label><input type="number" min={0} className="form-input" value={m.creditos} onChange={e => setModulo(i,'creditos',e.target.value)} /></div>
                  <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Semestres ref.</label><input className="form-input" value={m.semestres_referenciales} onChange={e => setModulo(i,'semestres_referenciales',e.target.value)} /></div>
                </div>
              </div>
            ))}
          </div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Crear programa'}</button><Link href="/carreras" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
