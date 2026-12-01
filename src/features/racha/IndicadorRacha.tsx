import type { Racha } from '../../domain/racha';
import estilos from './IndicadorRacha.module.css';

function IconoFuego() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        className={estilos.llama}
        d="M12 2.5c.6 3.2 2.4 4.9 4 6.6 1.6 1.7 3 3.6 3 6.2A7 7 0 0 1 5 15.3c0-2.4 1.2-4.2 2.6-5.6.2 1.7 1 2.9 2.3 3.4C9.4 9.2 10.3 5.6 12 2.5Z"
      />
      <path
        className={estilos.nucleo}
        d="M12 12.5c1.6 1.6 2.7 2.8 2.7 4.4a2.7 2.7 0 0 1-5.4 0c0-1.3.7-2.3 1.6-3 .2.7.5 1.2 1 1.4.1-1.1.1-1.9.1-2.8Z"
      />
    </svg>
  );
}

/**
 * Racha de respuestas sabidas seguidas y el record. El numero vuelve a animarse cada
 * vez que cambia (key), salvo con prefers-reduced-motion.
 */
export function IndicadorRacha({ racha, className }: { racha: Racha; className?: string }) {
  const encendida = racha.actual > 0;
  const record = encendida && racha.actual === racha.maxima;
  const descripcion =
    `Racha: ${racha.actual} ${racha.actual === 1 ? 'sabida seguida' : 'sabidas seguidas'}. ` +
    `Récord: ${racha.maxima}.`;
  return (
    <div
      className={[estilos.racha, encendida ? estilos.encendida : '', className]
        .filter(Boolean)
        .join(' ')}
      role="img"
      aria-label={descripcion}
      title={descripcion}
    >
      <IconoFuego />
      <span key={racha.actual} className={estilos.actual}>
        {racha.actual}
      </span>
      <span className={`${estilos.maxima} ${record ? estilos.record : ''}`}>
        máx {racha.maxima}
      </span>
    </div>
  );
}
