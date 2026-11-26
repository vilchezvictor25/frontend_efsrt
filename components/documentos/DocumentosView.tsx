'use client';

import { useRef, useState } from 'react';
import { DataDocumentos, DocumentoEstudiante, Estudiante, Modulo } from '@/lib/api';
import ModalObservaciones from './ModalObservaciones';

const ESTILOS_ESTADO: Record<string, string> = {
  pendiente: 'badge-warning',
  revisado: 'badge-active',
  observado: 'badge-inactive',
  aprobado: 'badge-active',
};

export const NOMBRE_ESTADO: Record<string, string> = {
  pendiente: 'Pendiente',
  revisado: 'Revisado',
  observado: 'Observado',
  aprobado: 'Aprobado',
};

interface Props {
  data: DataDocumentos;
  mode: 'estudiante' | 'supervisor';
  estudiante?: Estudiante;
  onUpload?: (entrega: DocumentoEstudiante, file: File, idModulo?: number) => Promise<void>;
  onDelete?: (entrega: DocumentoEstudiante) => Promise<void>;
  onEvaluar?: (entrega: DocumentoEstudiante, estado: string, observaciones: string) => Promise<void>;
  onAsegurar?: (estudianteId: number) => Promise<void>;
  cargandoAccion?: boolean;
}

export default function DocumentosView({
  data,
  mode,
  estudiante,
  onUpload,
  onDelete,
  onEvaluar,
  onAsegurar,
  cargandoAccion = false,
}: Props) {
  const modulos = data.modulos || [];
  const catalogo = data.catalogo || [];
  const entregas = data.documentos || [];

  const [moduloSeleccionado, setModuloSeleccionado] = useState(modulos[0]?.id_modulo ?? null);
  const [observacionEmergente, setObservacionEmergente] = useState<DocumentoEstudiante | null>(null);
  const [evaluando, setEvaluando] = useState<DocumentoEstudiante | null>(null);
  const [archivoRef, setArchivoRef] = useState<{ idDocumento: number; idModulo?: number; fila?: DocumentoEstudiante } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generarFila = (modulo: Modulo | null, docCatalogo: any): DocumentoEstudiante | undefined => {
    return entregas.find(
      (e) => e.id_documento === docCatalogo.id_documento && (e.id_modulo ?? null) === (modulo?.id_modulo ?? null)
    );
  };

  const puedeSubir = (entrega?: DocumentoEstudiante) => {
    if (!entrega || !entrega.estado) return true;
    return ['pendiente', 'observado'].includes(entrega.estado) || !entrega.ruta_archivo;
  };

  const puedeEliminar = (entrega?: DocumentoEstudiante) => {
    return entrega && entrega.ruta_archivo && entrega.estado !== 'aprobado' && ['pendiente', 'observado', 'revisado'].includes(entrega.estado);
  };

  const seleccionarModulo = (id: number | null) => {
    setModuloSeleccionado(id);
    setArchivoRef(null);
  };

  const abrirSelector = (entrega: DocumentoEstudiante | undefined) => {
    const modulo = modulos.find((m) => m.id_modulo === moduloSeleccionado);
    setArchivoRef({
      idDocumento: entrega?.id_documento ?? 0,
      idModulo: modulo?.id_modulo ?? undefined,
      fila: entrega,
    });
    setTimeout(() => fileInputRef.current?.click(), 0);
  };

  const manejarArchivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !archivoRef?.idDocumento) return;
    e.target.value = '';

    const permitidos = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx'];
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!permitidos.includes(ext)) {
      alert('Formato no permitido. Solo se aceptan archivos PDF, JPG, JPEG, PNG, DOC y DOCX.');
      setArchivoRef(null);
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      alert('El archivo supera el tamaño máximo permitido (hasta 50 MB, según configuración del servidor).');
      setArchivoRef(null);
      return;
    }

    const fila: DocumentoEstudiante =
      archivoRef.fila ??
      ({
        id_documento: archivoRef.idDocumento,
        id_modulo: archivoRef.idModulo,
        id_estudiante: 0,
        estado: 'pendiente',
      } as DocumentoEstudiante);
    if (onUpload) {
      await onUpload(fila, file, fila.id_modulo);
    }
    setArchivoRef(null);
  };

  const estadosPermitidos = ['pendiente', 'revisado', 'observado', 'aprobado'];

  const cambiarEstado = async (entrega: DocumentoEstudiante, estado: string) => {
    if (!onEvaluar) return;
    if (estado === 'observado' || estado === 'aprobado') {
      setEvaluando({ ...entrega, estado });
    } else {
      await onEvaluar(entrega, estado, entrega.observaciones || '');
    }
  };

  const guardarObservaciones = async (texto: string) => {
    if (!evaluando || !onEvaluar) return;
    await onEvaluar(evaluando, evaluando.estado, texto);
    setEvaluando(null);
  };

  const sinFilas = !modulos.length && entregas.length === 0;

  return (
    <div>
      {mode === 'supervisor' && estudiante && (
        <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ fontSize: '1.21rem', fontWeight: 700 }}>{estudiante.nombres} {estudiante.apellidos}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '.95rem' }}>
              {estudiante.codigo_estudiante} · {estudiante.correo}
            </div>
          </div>
          {onAsegurar && (
            <button className="btn btn-outline btn-sm" onClick={() => onAsegurar(estudiante.id_estudiante!)} disabled={cargandoAccion}>
              {cargandoAccion ? 'Asegurando...' : 'Crear filas de documentos faltantes'}
            </button>
          )}
        </div>
      )}

      {modulos.length > 0 && (
        <div className="tabs" style={{ display: 'flex', gap: '.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          {modulos.map((m) => (
            <button
              key={m.id_modulo}
              className={`btn btn-sm ${moduloSeleccionado === m.id_modulo ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => seleccionarModulo(m.id_modulo ?? null)}
            >
              {m.nombre_modulo || `Módulo ${m.numero_modulo}`}
            </button>
          ))}
        </div>
      )}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Tipo de Documento</th>
                <th>Archivo</th>
                <th>Subir / Ver</th>
                <th>Eliminar</th>
                <th>Estado</th>
                <th>Observaciones</th>
              </tr>
            </thead>
            <tbody>
              {catalogo.length === 0 && (
                <tr><td colSpan={6}><div className="empty">No hay tipos de documento registrados.</div></td></tr>
              )}
              {catalogo.map((doc) => {
                const modulo = modulos.find((m) => m.id_modulo === moduloSeleccionado) || null;
                const entrega = generarFila(modulo, doc);
                const hayArchivo = !!entrega?.ruta_archivo && !!entrega?.archivo_url;
                const subirPermitido = mode === 'estudiante' && puedeSubir(entrega);
                const eliminarPermitido = mode === 'estudiante' && puedeEliminar(entrega);
                const evaluarPermitido = mode === 'supervisor';

                return (
                  <tr key={`${modulo?.id_modulo ?? 'g'}-${doc.id_documento}`}>
                    <td style={{ fontWeight: 600 }}>{doc.titulo}</td>
                    <td>
                      {hayArchivo ? (
                        <a href={entrega!.archivo_url} target="_blank" rel="noopener noreferrer" className="link-celda">
                          {entrega!.nombre_original || 'Ver archivo'}
                        </a>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)' }}>No subido</span>
                      )}
                    </td>
                    <td>
                      <div className="actions">
                        {subirPermitido && (
                          <button className="btn btn-outline btn-sm" onClick={() => abrirSelector(entrega)}>
                            {hayArchivo ? 'Reemplazar' : 'Subir'}
                          </button>
                        )}
                        {evaluarPermitido && hayArchivo && (
                          <a href={entrega!.archivo_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">Ver / Descargar</a>
                        )}
                        {mode === 'estudiante' && !subirPermitido && !hayArchivo && (
                          <span style={{ color: 'var(--text-secondary)', fontSize: '.9rem' }}>—</span>
                        )}
                      </div>
                    </td>
                    <td>
                      {eliminarPermitido ? (
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete?.(entrega!)} aria-label="Eliminar">🗑</button>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)' }}>—</span>
                      )}
                    </td>
                    <td>
                      {mode === 'supervisor' && entrega ? (
                        <select
                          className="form-input"
                          style={{ width: 'auto', padding: '.3rem .6rem' }}
                          value={entrega.estado}
                          disabled={cargandoAccion}
                          onChange={(e) => cambiarEstado(entrega, e.target.value)}
                        >
                          {estadosPermitidos.map((s) => (
                            <option key={s} value={s}>{NOMBRE_ESTADO[s]}</option>
                          ))}
                        </select>
                      ) : (
                        <span className={`badge ${ESTILOS_ESTADO[entrega?.estado || 'pendiente'] || 'badge-warning'}`}>
                          {NOMBRE_ESTADO[entrega?.estado || 'pendiente']}
                        </span>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setObservacionEmergente(entrega ?? ({} as DocumentoEstudiante))}
                        disabled={!entrega}
                      >
                        Observaciones
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {sinFilas && <div className="empty">Aún no hay documentos.</div>}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        style={{ display: 'none' }}
        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
        onChange={manejarArchivo}
      />

      {observacionEmergente && (
        <ModalObservaciones
          titulo={observacionEmergente?.documento?.titulo || 'Documento'}
          estado={observacionEmergente?.estado || 'pendiente'}
          observaciones={observacionEmergente?.observaciones || ''}
          editable={mode === 'supervisor'}
          onGuardar={async (t) => {
            if (onEvaluar) {
              await onEvaluar(observacionEmergente!, observacionEmergente!.estado, t);
            }
            setObservacionEmergente(null);
          }}
          onCerrar={() => setObservacionEmergente(null)}
        />
      )}

      {evaluando && (
        <ModalObservaciones
          titulo={evaluando.documento?.titulo || 'Documento'}
          estado={evaluando.estado}
          observaciones={evaluando.observaciones || ''}
          editable
          guardando={cargandoAccion}
          onGuardar={guardarObservaciones}
          onCerrar={() => setEvaluando(null)}
        />
      )}
    </div>
  );
}
