import type { MateriaId } from '../domain/types';
import type { AlmacenClaveValor } from './progreso-repo';

/**
 * Secciones activas por materia. Devuelve lo guardado sin sanear (el dominio descarta
 * secciones que ya no existen); null si no hay nada o el dato es ilegible.
 */
export interface FiltrosRepositorio {
  cargar(materiaId: MateriaId): readonly string[] | null;
  guardar(materiaId: MateriaId, secciones: readonly string[]): void;
}

export const VERSION_FILTROS = 1;

export function claveFiltros(materiaId: MateriaId): string {
  return `ruleta-estudio:filtros:${materiaId}:v${VERSION_FILTROS}`;
}

interface DocumentoFiltros {
  version: typeof VERSION_FILTROS;
  secciones: string[];
}

function leer(crudo: string | null): readonly string[] | null {
  if (crudo === null) return null;
  try {
    const doc = JSON.parse(crudo) as Partial<DocumentoFiltros> | null;
    if (!doc || doc.version !== VERSION_FILTROS || !Array.isArray(doc.secciones)) return null;
    return doc.secciones.filter((s): s is string => typeof s === 'string');
  } catch {
    return null;
  }
}

/** Persistencia en localStorage. Los errores de escritura se ignoran: el filtro es preferencia. */
export function crearFiltrosLocalStorage(almacen: AlmacenClaveValor): FiltrosRepositorio {
  return {
    cargar: (id) => {
      try {
        return leer(almacen.getItem(claveFiltros(id)));
      } catch {
        return null;
      }
    },
    guardar(id, secciones) {
      const doc: DocumentoFiltros = { version: VERSION_FILTROS, secciones: [...secciones] };
      try {
        almacen.setItem(claveFiltros(id), JSON.stringify(doc));
      } catch {
        // Cuota llena o almacenamiento bloqueado: se sigue en memoria.
      }
    },
  };
}

/** Version en memoria, para tests y cuando no hay localStorage. */
export function crearFiltrosMemoria(
  inicial: Record<MateriaId, readonly string[]> = {},
): FiltrosRepositorio {
  const datos = new Map(Object.entries(inicial));
  return {
    cargar: (id) => datos.get(id) ?? null,
    guardar: (id, secciones) => {
      datos.set(id, [...secciones]);
    },
  };
}
