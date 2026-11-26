'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { DataLineaTiempo, Empresa, efsrtApi } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import LineaTiempoView from '@/components/efsrt/LineaTiempoView';

export default function ExpedienteEstudiante() {
  const params = useParams();
  const id = Number(params.id);
  const { hasRole } = useAuth();
  const esAutorizado = hasRole('admin', 'supervisor', 'responsable_efsrt');

  const [data, setData] = useState<DataLineaTiempo | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    setCargando(true);
    try {
      const [lt, emps] = await Promise.all([
        efsrtApi.getLineaTiempo(id),
        efsrtApi.listarEmpresas(),
      ]);
      setData(lt);
      setEmpresas(emps);
      setError('');
    } catch (e: any) {
      setError(e.message || 'Error al cargar expediente del estudiante');
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    if (esAutorizado) cargar();
  }, [esAutorizado, cargar]);

  if (!esAutorizado) {
    return <div className="alert alert-error">No tienes permisos para visualizar este expediente.</div>;
  }

  if (cargando) {
    return <div className="loading">Cargando expediente del estudiante...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Supervisión de Prácticas EFSRT</h1>
          <span style={{ color: 'var(--text-secondary)', fontSize: '1.01rem' }}>
            Revisión de documentos, evaluación de entregas y calificación de actas finales
          </span>
        </div>
        <Link href="/documentos" className="btn btn-outline">
          ← Volver a la Lista
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {data && (
        <LineaTiempoView
          data={data}
          mode={hasRole('supervisor') && !hasRole('admin', 'responsable_efsrt') ? 'supervisor' : 'admin'}
          empresas={empresas}
          onRecargar={cargar}
        />
      )}
    </div>
  );
}
