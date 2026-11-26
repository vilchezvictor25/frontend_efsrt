'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { efsrtApi, estudiantesApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function CrearEstudiante() {
  const router = useRouter();
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'supervisor', 'responsable_efsrt');
  const [programas, setProgramas] = useState<any[]>([]);
  const [form, setForm] = useState({
    codigo_estudiante: '', nombres: '', apellidos: '', correo: '', password_acceso: '', telefono: '', dni: '',
    estado: 'activo', semestre_actual: '1', id_programa: '', id_plan: '',
  });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [credenciales, setCredenciales] = useState<{ email: string; clave_inicial: string; nota?: string } | null>(null);

  useEffect(() => {
    efsrtApi.getEstructura().then((d) => setProgramas(Array.isArray(d) ? d : [])).catch(() => {});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'id_programa') {
        const prog = programas.find((p) => String(p.id_programa) === value);
        const plan = prog?.planes?.[0];
        next.id_plan = plan ? String(plan.id_plan) : '';
      }
      return next;
    });
  };

  if (!puedeGestionar) {
    return <div className="card"><div className="empty">No tienes permisos para registrar estudiantes.</div></div>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombres.trim() || !form.apellidos.trim()) { setError('Nombres y apellidos son obligatorios'); return; }
    if (form.correo.trim() && form.password_acceso.trim().length < 8) { setError('Asigna una contraseña de acceso de al menos 8 caracteres para el correo del estudiante.'); return; }
    try {
      setGuardando(true);
      const res: any = await estudiantesApi.crear({
        ...form,
        semestre_actual: Number(form.semestre_actual || 1),
        id_programa: form.id_programa ? Number(form.id_programa) : undefined,
        id_plan: form.id_plan ? Number(form.id_plan) : undefined,
        password_acceso: form.correo.trim() ? form.password_acceso : undefined,
      });
      if (res?.credenciales_acceso) {
        setCredenciales(res.credenciales_acceso);
        setError('');
      } else {
        router.push('/estudiantes');
      }
    } catch (err: any) { setError(err.message || 'Error al crear estudiante'); }
    finally { setGuardando(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Nuevo Estudiante</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>Registra al alumno, su programa de estudios y semestre actual.</p>
        </div>
        <Link href="/estudiantes" className="btn btn-outline">Volver</Link>
      </div>
      <div className="card" style={{ maxWidth: 860 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {credenciales && (
          <div className="alert alert-success" style={{ marginBottom: '1rem' }}>
            <div style={{ fontWeight: 800, marginBottom: '.25rem' }}>Estudiante registrado y acceso creado</div>
            <div style={{ fontSize: '1.01rem' }}>Correo: <strong>{credenciales.email}</strong></div>
            <div style={{ fontSize: '1.01rem' }}>Contraseña inicial: <strong style={{ fontFamily: 'monospace' }}>{credenciales.clave_inicial}</strong></div>
            <div style={{ fontSize: '.94rem', marginTop: '.35rem', color: 'var(--text-secondary)' }}>{credenciales.nota || 'Debe cambiar su contraseña después del primer acceso.'}</div>
            <div style={{ marginTop: '.75rem' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => router.push('/estudiantes')}>Continuar al padrón</button>
            </div>
          </div>
        )}
        {!credenciales && <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '.75rem' }}>
            <div className="form-group"><label className="form-label">Código</label><input name="codigo_estudiante" className="form-input" value={form.codigo_estudiante} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">DNI</label><input name="dni" className="form-input" value={form.dni} onChange={handleChange} /></div>
            <div className="form-group"><label className="form-label">Nombres *</label><input name="nombres" className="form-input" value={form.nombres} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Apellidos *</label><input name="apellidos" className="form-input" value={form.apellidos} onChange={handleChange} required /></div>
            <div className="form-group"><label className="form-label">Correo de acceso (asignado por admin)</label><input name="correo" type="email" className="form-input" value={form.correo} onChange={handleChange} placeholder="correo@ejemplo.com" /></div>
            <div className="form-group"><label className="form-label">Contraseña de acceso (asignada por admin)</label><input name="password_acceso" type="text" className="form-input" value={form.password_acceso} onChange={handleChange} placeholder="Mínimo 8 caracteres" autoComplete="new-password" /></div>
            <div className="form-group"><label className="form-label">Teléfono</label><input name="telefono" className="form-input" value={form.telefono} onChange={handleChange} /></div>
            <div className="form-group">
              <label className="form-label">Programa de estudios</label>
              <select name="id_programa" className="form-input" value={form.id_programa} onChange={handleChange}>
                <option value="">-- Seleccionar --</option>
                {programas.map((p) => <option key={p.id_programa} value={p.id_programa}>{p.nombre}{p.codigo ? ` (${p.codigo})` : ''}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Semestre actual</label>
              <select name="semestre_actual" className="form-input" value={form.semestre_actual} onChange={handleChange}>
                {[1,2,3,4,5,6].map((s) => <option key={s} value={s}>Semestre {s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select name="estado" className="form-input" value={form.estado} onChange={handleChange}>
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          {form.id_plan && <p style={{ color: 'var(--text-secondary)', fontSize: '.92rem', marginTop: '-.25rem' }}>Plan de estudios asignado automáticamente según el programa.</p>}
          <p style={{ color: 'var(--text-secondary)', fontSize: '.92rem', marginTop: '.35rem' }}>Si asignas correo, debes asignar también la contraseña de acceso. El estudiante podrá cambiarla después de ingresar.</p>
          <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={guardando}>{guardando ? 'Guardando...' : 'Guardar estudiante'}</button><Link href="/estudiantes" className="btn btn-outline">Cancelar</Link></div>
        </form>}
      </div>
    </div>
  );
}
