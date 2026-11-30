import { mezclar, type Rng } from '../random';
import type { Completar, Definicion, OpcionMultiple, Par, Reescribir, Unir } from '../types';
import { coincide } from './comparar';
import { limpiar } from './normalizar';

/** Evaluaciones puras por tipo. Los componentes de features/ejercicios las usan. */

export function evaluarDefinicion(ej: Definicion, entrada: string): boolean {
  return coincide(entrada, ej.respuestas);
}

/** Marcador de hueco en el texto de "completar". */
export const MARCA_HUECO = '___';

/** Divide el texto en tramos: entre tramo y tramo va un hueco. */
export function tramosDeTexto(texto: string): string[] {
  return texto.split(MARCA_HUECO);
}

export interface EvaluacionCompletar {
  readonly correcto: boolean;
  readonly porHueco: readonly boolean[];
}

export function evaluarCompletar(ej: Completar, valores: readonly string[]): EvaluacionCompletar {
  const porHueco = ej.huecos.map((h, i) => coincide(valores[i] ?? '', h.respuestas));
  return { correcto: porHueco.every(Boolean), porHueco };
}

export function evaluarOpcion(ej: OpcionMultiple, indice: number): boolean {
  return indice === ej.correcta;
}

export const CANTIDAD_UNIR = 5;

export interface TableroUnir {
  /** Pares en juego (subconjunto al azar). */
  readonly pares: readonly Par[];
  /** Columna izquierda, mezclada. */
  readonly izquierda: readonly string[];
  /** Columna derecha, mezclada por separado. */
  readonly derecha: readonly string[];
}

/** Elige `cantidad` pares al azar y mezcla cada columna. Consume rng; no usa Math.random. */
export function prepararUnir(ej: Unir, rng: Rng): TableroUnir {
  const cantidad = Math.min(ej.cantidad ?? CANTIDAD_UNIR, ej.pares.length);
  const pares = mezclar(ej.pares, rng).slice(0, cantidad);
  return {
    pares,
    izquierda: mezclar(
      pares.map((p) => p.izquierda),
      rng,
    ),
    derecha: mezclar(
      pares.map((p) => p.derecha),
      rng,
    ),
  };
}

export function esParCorrecto(t: TableroUnir, izquierda: string, derecha: string): boolean {
  return t.pares.some((p) => p.izquierda === izquierda && p.derecha === derecha);
}

/** "si" solo si todos los pares salieron bien al primer intento. */
export function resultadoUnir(errores: number): 'si' | 'no' {
  return errores === 0 ? 'si' : 'no';
}

/**
 * Para reescribir (autoevaluacion): indica si lo escrito coincide con un modelo.
 * Acepta que el usuario escriba la oracion completa o solo la continuacion del comienzo.
 */
export function coincideConModelo(ej: Reescribir, entrada: string): boolean {
  if (limpiar(entrada) === '') return false;
  const completa = limpiar(entrada).startsWith(limpiar(ej.comienzo))
    ? entrada
    : `${ej.comienzo} ${entrada}`;
  return coincide(completa, ej.respuestasModelo) || coincide(entrada, ej.respuestasModelo);
}
