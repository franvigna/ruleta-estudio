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

function IconoTrofeo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        className={estilos.copa}
        d="M7 3.5h10v5a5 5 0 0 1-10 0v-5ZM7 5.5H4.5a3 3 0 0 0 3 4M17 5.5h2.5a3 3 0 0 1-3 4M12 13.5v3.5M8.5 20.5h7l-1-3.5h-5l-1 3.5Z"
      />
    </svg>
  );
}

function seguidas(n: number): string {
  return `${n} ${n === 1 ? 'sabida seguida' : 'sabidas seguidas'}`;
}

/**
 * Dos indicadores separados: la racha en curso (fuego) y el record (trofeo). El numero de
 * la racha vuelve a animarse cada vez que cambia (key), salvo con prefers-reduced-motion.
 */
export function IndicadorRacha({ racha, className }: { racha: Racha; className?: string }) {
  const encendida = racha.actual > 0;
  const recordNuevo = encendida && racha.actual === racha.maxima;
  const actual = `Racha actual: ${seguidas(racha.actual)}`;
  const record = `Récord: ${seguidas(racha.maxima)}`;
  return (
    <div className={[estilos.grupo, className].filter(Boolean).join(' ')}>
      <div
        className={`${estilos.pastilla} ${encendida ? estilos.encendida : ''}`}
        role="img"
        aria-label={actual}
        title={actual}
      >
        <IconoFuego />
        <span className={estilos.datos}>
          <span key={racha.actual} className={estilos.numero}>
            {racha.actual}
          </span>
          <span className={estilos.etiqueta}>racha</span>
        </span>
      </div>
      <div
        className={`${estilos.pastilla} ${estilos.record} ${recordNuevo ? estilos.recordNuevo : ''}`}
        role="img"
        aria-label={record}
        title={record}
      >
        <IconoTrofeo />
        <span className={estilos.datos}>
          <span className={estilos.numero}>{racha.maxima}</span>
          <span className={estilos.etiqueta}>récord</span>
        </span>
      </div>
    </div>
  );
}
