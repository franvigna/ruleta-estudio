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

/** true si estan activas todas las secciones de la materia. */
export function sonTodas(m: Materia, activas: SeccionesActivas): boolean {
  return m.areas.every((a) => estaActiva(activas, a.id));
}

export type AccionFiltros =
  /** Estudiar solo una categoria: queda activa unicamente esa seccion. */
  | { readonly tipo: 'solo'; readonly materia: Materia; readonly seccion: AreaId }
  /** Suma o saca una categoria. Desde "todo" parte solo con esa. Sin ninguna vuelve a todo. */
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
      const ids = a.materia.areas.map((x) => x.id);
      if (!ids.includes(a.seccion)) return s;
      if (sonTodas(a.materia, s)) return [a.seccion];
      const nuevas = s.includes(a.seccion)
        ? s.filter((x) => x !== a.seccion)
        : ids.filter((id) => id === a.seccion || s.includes(id));
      return nuevas.length === 0 || nuevas.length === ids.length
        ? todasLasSecciones(a.materia)
        : nuevas;
    }
    case 'solo': {
      if (!a.materia.areas.some((x) => x.id === a.seccion)) return s;
      if (s.length === 1 && s[0] === a.seccion) return s;
      return [a.seccion];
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
