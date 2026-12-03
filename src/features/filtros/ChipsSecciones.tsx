import type { CSSProperties } from 'react';
import { varArea } from '../../shared/ui';
import estilos from './ChipsSecciones.module.css';

export interface ChipsSeccionesProps {
  secciones: readonly { id: string; nombre: string }[];
  activas: readonly string[];
  /** true si estan todas activas (no hay filtro). */
  todas: boolean;
  /** Cantidad de temas por seccion (opcional, se muestra en el chip). */
  temasPorSeccion?: Readonly<Record<string, number>>;
  alElegir(id: string): void;
  alElegirTodas(): void;
}

/**
 * Selector de categoria: "Todo" o una o varias secciones. Cada chip se suma o se saca;
 * la ruleta muestra solo los temas de las activas.
 */
export function ChipsSecciones({
  secciones,
  activas,
  todas,
  temasPorSeccion,
  alElegir,
  alElegirTodas,
}: ChipsSeccionesProps) {
  return (
    <div className={estilos.chips} role="group" aria-label="Qué estudiar">
      <button
        type="button"
        className={`${estilos.chip} ${estilos.todo} ${todas ? estilos.activa : ''}`}
        aria-pressed={todas}
        onClick={alElegirTodas}
      >
        Todo
      </button>
      {secciones.map((s) => {
        const activa = !todas && activas.includes(s.id);
        const cantidad = temasPorSeccion?.[s.id];
        return (
          <button
            key={s.id}
            type="button"
            className={`${estilos.chip} ${activa ? estilos.activa : ''}`}
            style={{ '--c': varArea(s.id), '--c2': varArea(s.id, true) } as CSSProperties}
            aria-pressed={activa}
            onClick={() => alElegir(s.id)}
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
