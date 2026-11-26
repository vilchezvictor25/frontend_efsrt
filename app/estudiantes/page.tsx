'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { estudiantesApi, Estudiante } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';

export default function EstudiantesList() {
  const { hasRole } = useAuth();
  const puedeGestionar = hasRole('admin', 'supervisor', 'responsable_efsrt');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    estudiantesApi.listar()
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => setError('Error al cargar estudiantes'))
      .finally(() => setLoading(false));
  }, []);

  const eliminar = async (id: number) => {
    if (!confirm('¿Eliminar estudiante?')) return;
    try {
      await estudiantesApi.eliminar(id);
      setItems(items.filter((i) => i.id_estudiante !== id));
    } catch { setError('Error al eliminar'); }
  };

  if (loading) return <div className="loading">Cargando estudiantes...</div>;
  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Padrón de Estudiantes</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.01rem', marginTop: '.2rem' }}>
            Registro, programa de estudios y avance de semestre. Responsable y supervisor pueden actualizar el semestre cuando el alumno avanza.
          </p>
        </div>
        {puedeGestionar && <Link href="/estudiantes/create" className="btn btn-primary">Nuevo Estudiante</Link>}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {items.length === 0 ? (
        <div className="card"><div className="empty">No hay estudiantes registrados. Usa “Nuevo Estudiante” para agregarlos.</div></div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Estudiante</th>
                  <th>DNI</th>
                  <th>Programa</th>
                  <th>Semestre</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {items.map((i) => (
                  <tr key={i.id_estudiante}>
                    <td><span className="badge badge-outline">{i.codigo_estudiante || '—'}</span></td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{i.apellidos}, {i.nombres}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>{i.correo || ''}</div>
                    </td>
                    <td>{i.dni || '-'}</td>
                    <td style={{ fontSize: '.96rem' }}>{i.programa?.nombre || '-'}</td>
                    <td><span className="badge badge-outline">Sem. {i.semestre_actual ?? 1}</span></td>
                    <td><span className={`badge ${i.estado === 'activo' ? 'badge-active' : 'badge-inactive'}`}>{i.estado}</span></td>
                    <td>
                      <div className="actions">
                        {puedeGestionar && (
                          <>
                            <Link href={`/estudiantes/${i.id_estudiante}`} className="btn btn-outline btn-sm">Editar / Avanzar semestre</Link>
                            <button className="btn btn-danger btn-sm" onClick={() => eliminar(i.id_estudiante!)}>Eliminar</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
