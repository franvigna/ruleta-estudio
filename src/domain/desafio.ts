import { enteroAlAzar, mezclar, type Rng } from './random';
import { planificarGiro, type PlanGiro } from './ruleta-math';
import type { Area, Ejercicio, Materia, Tema } from './types';

/**
 * Desafios del oral: ademas de la pregunta, una ruleta de estructura (conector o tiempo
 * verbal) y otra de vocabulario del tema. No se califican ni se guardan.
 */

export const AREA_ESTRUCTURAS = 'desafio-estructuras';
export const AREA_VOCABULARIO = 'desafio-vocabulario';
/** Sectores maximos de la ruleta de palabras: con mas no se leen. */
export const MAX_SECTORES = 12;
/** Largo maximo del texto de un sector. */
export const MAX_ETIQUETA = 18;

export interface Sector {
  readonly id: string;
  /** Texto completo (resultado). */
  readonly texto: string;
  /** Texto del sector en la ruleta. */
  readonly etiquetaCorta: string;
  readonly pista?: string;
  readonly area: string;
}

export interface EstadoRueda {
  readonly sectores: readonly Sector[];
  readonly rot: number;
  readonly giro: PlanGiro | null;
  readonly ganador: number | null;
}

export function recortar(texto: string, max = MAX_ETIQUETA): string {
  return texto.length <= max ? texto : `${texto.slice(0, max - 3).trimEnd()}...`;
}

/** El desafio acompana a las preguntas para hablar: orales y de comprension del libro. */
export function tieneDesafio(materia: Materia, ejercicio: Ejercicio): boolean {
  return (
    materia.desafios !== undefined &&
    (ejercicio.tipo === 'oral' || ejercicio.tipo === 'comprension')
  );
}

/** Areas extra para registrar los colores de las ruletas de desafio. */
export function areasDeDesafio(materia: Materia): Area[] {
  const d = materia.desafios;
  if (!d) return [];
  const areas: Area[] = [
    {
      id: AREA_ESTRUCTURAS,
      nombre: d.estructuras.nombre,
      color: d.estructuras.color,
      colorSuave: d.estructuras.colorSuave,
    },
  ];
  if (d.vocabulario) {
    areas.push({
      id: AREA_VOCABULARIO,
      nombre: d.vocabulario.nombre,
      color: d.vocabulario.color,
      colorSuave: d.vocabulario.colorSuave,
    });
  }
  return areas;
}

export function sectoresEstructuras(materia: Materia): Sector[] {
  const d = materia.desafios;
  if (!d) return [];
  return d.estructuras.items.map((it, i) => ({
    id: `e${i}`,
    texto: it.etiqueta,
    etiquetaCorta: recortar(it.corta ?? it.etiqueta),
    ...(it.pista !== undefined ? { pista: it.pista } : {}),
    area: AREA_ESTRUCTURAS,
  }));
}

/**
 * Palabras del desafio para un tema: las de su lista, o todas si pide "general".
 * Null si el tema no pide vocabulario o la lista no existe.
 */
export function poolVocabulario(materia: Materia, tema: Tema): readonly string[] | null {
  const voc = materia.desafios?.vocabulario;
  if (!voc || tema.vocabulario === undefined) return null;
  if (tema.vocabulario === 'general') {
    return [...new Set(voc.listas.flatMap((l) => l.palabras))];
  }
  const lista = voc.listas.find((l) => l.tema === tema.vocabulario);
  return lista ? lista.palabras : null;
}

/** Nombre de la lista de vocabulario del tema, para mostrar de donde sale la palabra. */
export function nombreListaVocabulario(materia: Materia, tema: Tema): string | null {
  const voc = materia.desafios?.vocabulario;
  if (!voc || tema.vocabulario === undefined) return null;
  if (tema.vocabulario === 'general') return 'Todo el vocabulario';
  return voc.listas.find((l) => l.tema === tema.vocabulario)?.nombre ?? null;
}

/** Hasta `max` palabras al azar, como sectores de la ruleta. */
export function sectoresVocabulario(
  pool: readonly string[],
  rng: Rng,
  max = MAX_SECTORES,
): Sector[] {
  return mezclar(pool, rng)
    .slice(0, max)
    .map((p, i) => ({
      id: `v${i}-${p}`,
      texto: p,
      etiquetaCorta: recortar(p),
      area: AREA_VOCABULARIO,
    }));
}

export function ruedaInicial(sectores: readonly Sector[]): EstadoRueda {
  return { sectores, rot: 0, giro: null, ganador: null };
}

/**
 * Empieza un giro hacia un sector al azar. Con `sectores` nuevos (vocabulario) la ruleta
 * cambia de palabras antes de girar. Si ya esta girando no hace nada.
 */
export function girarRueda(
  s: EstadoRueda,
  reducido: boolean,
  rng: Rng,
  sectores: readonly Sector[] = s.sectores,
): EstadoRueda {
  if (s.giro || sectores.length === 0) return s;
  const indice = enteroAlAzar(rng, sectores.length);
  const giro = planificarGiro(indice, sectores.length, s.rot, reducido, rng);
  return { sectores, rot: s.rot, giro, ganador: null };
}

export function terminarRueda(s: EstadoRueda): EstadoRueda {
  if (!s.giro) return s;
  return { ...s, rot: s.giro.desde + s.giro.delta, giro: null, ganador: s.giro.indice };
}

/** Sector ganador del ultimo giro, o null. */
export function resultadoRueda(s: EstadoRueda): Sector | null {
  return s.ganador === null ? null : (s.sectores[s.ganador] ?? null);
}
