'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { efsrtApi, estudiantesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EditarEstudiante() {
  const router = useRouter();
  const params = useParams();
  const id = Number(params.id);
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'supervisor', 'responsable_efsrt');
  const [programas, setProgramas] = useState<any[]>([]);
  const [form, setForm] = useState<any>({
    codigo_estudiante: '', nombres: '', apellidos: '', correo: '', password_acceso: '', telefono: '', dni: '',
    estado: 'activo', semestre_actual: 1, id_programa: '', id_plan: '',
  });
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [credenciales, setCredenciales] = useState<{ email: string; clave_inicial: string; nota?: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    Promise.all([estudiantesApi.obtener(id), efsrtApi.getEstructura()])
      .then(([est, estr]) => {
        setProgramas(Array.isArray(estr) ? estr : []);
        setForm({
          ...est,
          password_acceso: '',
          semestre_actual: est.semestre_actual ?? 1,
          id_programa: est.id_programa ?? '',
          id_plan: est.id_plan ?? '',
        });
      })
      .catch((e) => setError(e.message || 'Error al cargar estudiante'))
      .finally(() => setCargando(false));
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev: any) => {
      const next = { ...prev, [name]: value };
      if (name === 'id_programa') {
        const prog = programas.find((p) => String(p.id_programa) === value);
        const plan = prog?.planes?.[0];
        next.id_plan = plan ? plan.id_plan : '';
      }
      if (name === 'semestre_actual') next.semestre_actual = Number(value);
      return next;
    });
  };

  if (cargando) return <div className="loading">Cargando estudiante...</div>;
  if (!puedeGestionar) return <div className="card"><div className="empty">No tienes permisos para editar estudiantes.</div></div>;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (String(form.password_acceso || '').trim() && String(form.password_acceso).trim().length < 8) {
      setError('Si asignas una nueva contraseña, debe tener al menos 8 caracteres.');
      return;
    }
    try {
      setGuardando(true);
      setError(''); setOk(''); setCredenciales(null);
      const payload: any = {
        ...form,
        semestre_actual: Number(form.semestre_actual || 1),
        id_programa: form.id_programa ? Number(form.id_programa) : null,
        id_plan: form.id_plan ? Number(form.id_plan) : null,
      };
      if (!String(form.password_acceso || '').trim()) delete payload.password_acceso;
      const res: any = await estudiantesApi.actualizar(id, payload);
      if (res?.credenciales_acceso) {
        setCredenciales(res.credenciales_acceso);
        setOk(res?.mensaje || 'Actualizado. Se asignaron/actualizaron credenciales de acceso.');
        setForm((f: any) => ({ ...f, password_acceso: '' }));
      } else {
        router.push('/estudiantes');
      }
    } catch (err: any) { setError(err.message || 'Error al actualizar'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Editar Estudiante / Avance de Semestre</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>Responsable y supervisor pueden actualizar el semestre cuando el alumno avanza cada año/período.</p>
        </div>
        <Link href="/estudiantes" className="btn btn-outline">Volver</Link>
      </div>
      <div className="card" style={{ maxWidth: 860 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {ok && <div className="alert alert-success">{ok}</div>}
        {credenciales && (
          <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
            <div style={{ fontWeight: 800, marginBottom: '.25rem' }}>Credenciales de acceso</div>
            <div style={{ fontSize: '1.01rem' }}>Correo: <strong>{credenciales.email}</strong></div>
            <div style={{ fontSize: '1.01rem' }}>Contraseña asignada: <strong style={{ fontFamily: 'monospace' }}>{credenciales.clave_inicial}</strong></div>
            <div style={{ fontSize: '.94rem', marginTop: '.35rem', color: 'var(--text-secondary)' }}>{credenciales.nota}</div>
            <div style={{ marginTop: '.75rem' }}><button type="button" className="btn btn-primary btn-sm" onClick={() => router.push('/estudiantes')}>Volver al padrón</button></div>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
            <div className="form-group"><label className="form-label">Código</label><input name="codigo_estudiante" className="form-input" value={form.codigo_estudiante || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">DNI</label><input name="dni" className="form-input" value={form.dni || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Nombres *</label><input name="nombres" className="form-input" value={form.nombres || ''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Apellidos *</label><input name="apellidos" className="form-input" value={form.apellidos || ''} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Correo de acceso (admin)</label><input name="correo" type="email" className="form-input" value={form.correo || ''} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Nueva contraseña de acceso (opcional)</label><input name="password_acceso" type="text" className="form-input" value={form.password_acceso || ''} onChange={handleChange} placeholder="Dejar en blanco para no cambiar" autoComplete="new-password" /></div>
            <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono" className="form-input" value={form.telefono || ''} onChange={handleChange} /></div>
            <div className="form-group">
              <label className="form-label">Programa de estudios</label>
              <select name="id_programa" className="form-input" value={form.id_programa || ''} onChange={handleChange}>
                <option value="">-- Seleccionar --</option>
                {programas.map((p) => <option key={p.id_programa} value={p.id_programa}>{p.nombre}{p.codigo ? ` (${p.codigo})` : ''}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Semestre actual (avance del alumno)</label>
              <select name="semestre_actual" className="form-input" value={form.semestre_actual ?? 1} onChange={handleChange}>
                {[1,2,3,4,5,6].map((s) => <option key={s} value={s}>Semestre {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select name="estado" className="form-input" value={form.estado || 'activo'} onChange={handleChange}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar cambios'}</button><Link href="/estudiantes" className="btn btn-outline">Cancelar</Link></div>
        </form>
      </div>
    </div>
  );
}
