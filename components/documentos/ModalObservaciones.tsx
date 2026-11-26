'use client';

import { useState } from 'react';

interface Props {
  titulo: string;
  observaciones: string;
  editable?: boolean;
  estado: string;
  onGuardar: (observaciones: string) => void;
  onCerrar: () => void;
  guardando?: boolean;
}

export default function ModalObservaciones({
  titulo,
  observaciones,
  editable = false,
  estado,
  onGuardar,
  onCerrar,
  guardando = false,
}: Props) {
  const [texto, setTexto] = useState(observaciones || '');

  return (
    <div className="modal-overlay" onClick={onCerrar}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Observaciones</h3>
          <button className="modal-close" onClick={onCerrar} aria-label="Cerrar">×</button>
        </div>
        <div className="modal-body">
          <div style={{ marginBottom: '0.75rem' }}>
            <span style={{ fontWeight: 600, color: 'var(--accent-light)' }}>{titulo}</span>
            <span style={{ marginLeft: '0.5rem' }}>
              <span className={`badge ${estado === 'aprobado' ? 'badge-active' : estado === 'observado' ? 'badge-inactive' : 'badge-warning'}`}>{estado}</span>
            </span>
          </div>
          {editable ? (
            <textarea
              className="form-input modal-textarea"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escribe aquí las observaciones o correcciones para el estudiante..."
            />
          ) : (
            <div className="modal-observaciones">
              {observaciones || 'El supervisor aún no ha dejado observaciones.'}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCerrar}>{editable ? 'Cancelar' : 'Cerrar'}</button>
          {editable && (
            <button className="btn btn-primary" onClick={() => onGuardar(texto)} disabled={guardando}>
              {guardando ? 'Guardando...' : 'Guardar observaciones'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
