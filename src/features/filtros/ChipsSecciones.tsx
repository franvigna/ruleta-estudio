import type { CSSProperties } from 'react';
import { varArea } from '../../shared/ui';
import estilos from './ChipsSecciones.module.css';

export interface ChipsSeccionesProps {
  secciones: readonly { id: string; nombre: string }[];
  activas: readonly string[];
  /** Cantidad de temas por seccion (opcional, se muestra en el chip). */
  temasPorSeccion?: Readonly<Record<string, number>>;
  alAlternar(id: string): void;
}

/**
 * Un chip por seccion, todos activos por defecto. Apagar uno saca la seccion de la
 * ruleta. El ultimo activo queda deshabilitado: siempre tiene que haber al menos uno.
 */
export function ChipsSecciones({
  secciones,
  activas,
  temasPorSeccion,
  alAlternar,
}: ChipsSeccionesProps) {
  const unica = activas.length === 1;
  return (
    <div className={estilos.chips} role="group" aria-label="Secciones en la ruleta">
      {secciones.map((s) => {
        const activa = activas.includes(s.id);
        const bloqueada = activa && unica;
        const cantidad = temasPorSeccion?.[s.id];
        return (
          <button
            key={s.id}
            type="button"
            className={`${estilos.chip} ${activa ? estilos.activa : ''}`}
            style={{ '--c': varArea(s.id), '--c2': varArea(s.id, true) } as CSSProperties}
            aria-pressed={activa}
            aria-disabled={bloqueada || undefined}
            title={bloqueada ? 'Tiene que quedar al menos una sección activa' : undefined}
            onClick={() => {
              if (!bloqueada) alAlternar(s.id);
            }}
          >
            <span className={estilos.punto} aria-hidden="true" />
            {s.nombre}
            {cantidad !== undefined ? <span className={estilos.cantidad}>{cantidad}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
