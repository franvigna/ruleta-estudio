import type { AreaId, Materia } from './types';

/**
 * Filtro de secciones (las areas de la materia). Paso previo que arma el pool: la
 * ruleta y la estrategia reciben la materia filtrada y no saben nada de secciones.
 */
export type SeccionesActivas = readonly AreaId[];

/** Todas las secciones, en el orden de materia.json. */
export function todasLasSecciones(m: Materia): SeccionesActivas {
  return m.areas.map((a) => a.id);
}

/**
 * Valida lo guardado: descarta secciones que ya no existen, duplicados y valores raros.
 * Si no queda ninguna valida (o no habia nada), vuelven todas las secciones.
 */
export function sanearSecciones(m: Materia, guardadas: unknown): SeccionesActivas {
  if (!Array.isArray(guardadas)) return todasLasSecciones(m);
  const pedidas = new Set(guardadas.filter((x): x is string => typeof x === 'string'));
  const validas = m.areas.map((a) => a.id).filter((id) => pedidas.has(id));
  return validas.length > 0 ? validas : todasLasSecciones(m);
}

export function estaActiva(activas: SeccionesActivas, id: AreaId): boolean {
  return activas.includes(id);
}

/** El ultimo chip activo no se puede apagar. */
export function puedeApagar(activas: SeccionesActivas, id: AreaId): boolean {
  return !estaActiva(activas, id) || activas.length > 1;
}

export type AccionFiltros =
  | { readonly tipo: 'alternar'; readonly materia: Materia; readonly seccion: AreaId }
  | { readonly tipo: 'todas'; readonly materia: Materia }
  | { readonly tipo: 'cargar'; readonly materia: Materia; readonly guardadas: unknown };

/** Reducer puro. Devuelve la misma referencia si no hay cambio. */
export function filtrosReducer(s: SeccionesActivas, a: AccionFiltros): SeccionesActivas {
  switch (a.tipo) {
    case 'cargar':
      return sanearSecciones(a.materia, a.guardadas);
    case 'todas': {
      const todas = todasLasSecciones(a.materia);
      return todas.length === s.length ? s : todas;
    }
    case 'alternar': {
      if (!a.materia.areas.some((x) => x.id === a.seccion)) return s;
      if (!puedeApagar(s, a.seccion)) return s;
      const pedidas = estaActiva(s, a.seccion)
        ? s.filter((id) => id !== a.seccion)
        : [...s, a.seccion];
      // Se mantiene el orden de materia.json.
      return a.materia.areas.map((x) => x.id).filter((id) => pedidas.includes(id));
    }
  }
}

/**
 * Materia con solo los temas de las secciones activas. Las areas quedan completas
 * (los colores siguen disponibles). Si no se filtra nada devuelve la misma referencia.
 */
export function materiaFiltrada(m: Materia, activas: SeccionesActivas): Materia {
  const temas = m.temas.filter((t) => activas.includes(t.area));
  if (temas.length === m.temas.length || temas.length === 0) return m;
  return { ...m, temas };
}
