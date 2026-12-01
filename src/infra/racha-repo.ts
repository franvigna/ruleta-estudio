import { rachaVacia, sanearRacha, type Racha } from '../domain/racha';
import type { MateriaId } from '../domain/types';
import type { AlmacenClaveValor } from './progreso-repo';

/** Racha de respuestas sabidas seguidas, por materia. */
export interface RachaRepositorio {
  cargar(materiaId: MateriaId): Racha;
  guardar(materiaId: MateriaId, racha: Racha): void;
}

export const VERSION_RACHA = 1;

export function claveRacha(materiaId: MateriaId): string {
  return `ruleta-estudio:racha:${materiaId}:v${VERSION_RACHA}`;
}

function leer(crudo: string | null): Racha {
  if (crudo === null) return rachaVacia;
  try {
    const doc = JSON.parse(crudo) as { version?: unknown } | null;
    if (!doc || doc.version !== VERSION_RACHA) return rachaVacia;
    return sanearRacha(doc);
  } catch {
    return rachaVacia;
  }
}

/** Persistencia en localStorage. Los errores de escritura se ignoran (se sigue en memoria). */
export function crearRachaLocalStorage(almacen: AlmacenClaveValor): RachaRepositorio {
  return {
    cargar: (id) => {
      try {
        return leer(almacen.getItem(claveRacha(id)));
      } catch {
        return rachaVacia;
      }
    },
    guardar(id, racha) {
      try {
        almacen.setItem(
          claveRacha(id),
          JSON.stringify({ version: VERSION_RACHA, actual: racha.actual, maxima: racha.maxima }),
        );
      } catch {
        // Cuota llena o almacenamiento bloqueado.
      }
    },
  };
}

/** Version en memoria, para tests y cuando no hay localStorage. */
export function crearRachaMemoria(inicial: Record<MateriaId, Racha> = {}): RachaRepositorio {
  const datos = new Map(Object.entries(inicial));
  return {
    cargar: (id) => datos.get(id) ?? rachaVacia,
    guardar: (id, racha) => {
      datos.set(id, racha);
    },
  };
}
