'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EditarPrograma() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'responsable_efsrt');
  const [prog, setProg] = useState<any>(null);
  const [form, setForm] = useState<any>({ codigo: '', nombre: '', nivel: '', duracion_semestres: 6, estado: 'activo' });
  const [nuevoModulo, setNuevoModulo] = useState({ nombre_modulo: '', horas_requeridas: 240, creditos: 6, semestres_referenciales: '' });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      setCargando(true);
      const d = await efsrtApi.obtenerPrograma(id);
      setProg(d);
      setForm({ codigo: d.codigo || '', nombre: d.nombre || '', nivel: d.nivel || '', duracion_semestres: d.duracion_semestres || 6, estado: d.estado || 'activo' });
    } catch (e: any) { setError(e.message || 'Error al cargar programa'); }
    finally { setCargando(false); }
  };

  useEffect(() => { cargar(); }, [id]);
  const handleChange = (e: any) => setForm((f: any) => ({ ...f, [e.target.name]: e.target.value }));

  if (cargando) return <div className="loading">Cargando programa...</div>;
  if (!puedeGestionar) return <div className="card"><div className="empty">No tienes permisos para editar programas.</div></div>;

  const plan = prog?.planes?.find((x: any) => x.activo) || prog?.planes?.[0];
  const modulos = plan?.modulos || [];

  const guardarPrograma = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGuardando(true);
      await efsrtApi.actualizarPrograma(id, { ...form, duracion_semestres: Number(form.duracion_semestres) });
      await cargar();
      setError('');
    } catch (err: any) { setError(err.message || 'Error al actualizar'); }
    finally { setGuardando(false); }
  };

  const agregarModulo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoModulo.nombre_modulo.trim()) return alert('Ingresa el nombre del módulo');
    try {
      setGuardando(true);
      await efsrtApi.agregarModuloPrograma(id, { ...nuevoModulo, horas_requeridas: Number(nuevoModulo.horas_requeridas), creditos: Number(nuevoModulo.creditos) });
      setNuevoModulo({ nombre_modulo: '', horas_requeridas: 240, creditos: 6, semestres_referenciales: '' });
      await cargar();
    } catch (err: any) { alert(err.message || 'Error al agregar módulo'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header"><div><h1>Editar Programa de Estudio</h1><p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>Modifica datos del programa y agrega módulos formativos (máximo 5).</p></div><Link href="/carreras" className="btn btn-outline">Volver</Link></div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ maxWidth: 980, marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 750, marginBottom: '.75rem' }}>Datos del programa</h2>
        <form onSubmit={guardarPrograma}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
            <div className="form-group"><label className="form-label">Código</label><input name="codigo" className="form-input" value={form.codigo} onChange={handleChange} required /></div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}><label className="form-label">Nombre</label><input name="nombre" className="form-input" value={form.nombre} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Nivel</label><input name="nivel" className="form-input" value={form.nivel} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Duración (semestres)</label><input name="duracion_semestres" type="number" min={1} className="form-input" value={form.duracion_semestres} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Estado</label><select name="estado" className="form-input" value={form.estado} onChange={handleChange}><option value="activo">Activo</option><option value="inactivo">Inactivo</option></select></div>
          </div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar programa'}</button></div>
        </form>
      </div>

      <div className="card" style={{ maxWidth: 980 }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 750, marginBottom: '.75rem' }}>Módulos formativos ({modulos.length}/5)</h2>
        {modulos.length === 0 ? <div className="empty">Sin módulos.</div> : (
          <div className="table-wrapper" style={{ marginBottom: '1rem' }}>
            <table><thead><tr><th>#</th><th>Nombre</th><th>Horas</th><th>Créditos</th><th>Semestres</th><th></th></tr></thead>
              <tbody>{modulos.map((m: any) => (
                <tr key={m.id_modulo}><td><span className="badge badge-info">M{m.numero_modulo}</span></td><td>{m.nombre_modulo}</td><td>{m.horas_requeridas}</td><td>{m.creditos}</td><td>{m.semestres_referenciales || '-'}</td><td><Link href="/modulos" className="btn btn-outline btn-sm">Editar horas/líneas</Link></td></tr>
              ))}</tbody></table>
          </div>
        )}

        {modulos.length < 5 ? (
          <form onSubmit={agregarModulo} className="card" style={{ background: 'var(--c-surface-2)' }}>
            <h3 style={{ fontSize: '1.06rem', fontWeight: 750, marginBottom: '.5rem' }}>Agregar módulo formativo</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '.6rem' }}>
              <div className="form-group" style={{ gridColumn: 'span 2', marginBottom: 0 }}><label className="form-label">Nombre *</label><input className="form-input" value={nuevoModulo.nombre_modulo} onChange={e => setNuevoModulo(s => ({...s, nombre_modulo: e.target.value}))} required /></div>
              <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Horas</label><input type="number" min={1} className="form-input" value={nuevoModulo.horas_requeridas} onChange={e => setNuevoModulo(s => ({...s, horas_requeridas: Number(e.target.value)}))} /></div>
              <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Créditos</label><input type="number" min={0} className="form-input" value={nuevoModulo.creditos} onChange={e => setNuevoModulo(s => ({...s, creditos: Number(e.target.value)}))} /></div>
              <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Semestres ref.</label><input className="form-input" value={nuevoModulo.semestres_referenciales} onChange={e => setNuevoModulo(s => ({...s, semestres_referenciales: e.target.value}))} placeholder="Ej. VII - VIII" /></div>
            </div>
            <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>Agregar módulo</button></div>
          </form>
        ) : (
          <div className="alert alert-info">Este programa ya tiene el máximo de 5 módulos formativos.</div>
        )}
      </div>
    </div>
  );
}
