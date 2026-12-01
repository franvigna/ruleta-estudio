import { mezclar, type Rng } from '../random';
import type { Completar, Definicion, OpcionMultiple, Par, Reescribir, Unir } from '../types';
import {
  comparar,
  coincide,
  nivelConjunto,
  type Comparacion,
  type NivelCoincidencia,
} from './comparar';
import { limpiar } from './normalizar';

/** Evaluaciones puras por tipo. Los componentes de features/ejercicios las usan. */

export function evaluarDefinicion(ej: Definicion, entrada: string): boolean {
  return coincide(entrada, ej.respuestas);
}

/** Como evaluarDefinicion, pero detecta respuestas parecidas (por ejemplo, un error de tipeo). */
export function compararDefinicion(ej: Definicion, entrada: string): Comparacion {
  return comparar(entrada, ej.respuestas);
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
  /** Nivel de coincidencia de cada hueco. */
  readonly niveles: readonly NivelCoincidencia[];
  /** exacta si todos lo son; distinta si alguno lo es; si no, parecida. */
  readonly nivel: NivelCoincidencia;
}

export function evaluarCompletar(ej: Completar, valores: readonly string[]): EvaluacionCompletar {
  const niveles = ej.huecos.map((h, i) => comparar(valores[i] ?? '', h.respuestas).nivel);
  const porHueco = niveles.map((n) => n === 'exacta');
  return { correcto: porHueco.every(Boolean), porHueco, niveles, nivel: nivelConjunto(niveles) };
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
 * Para reescribir (autoevaluacion): compara lo escrito con las respuestas modelo.
 * Acepta que el usuario escriba la oracion completa o solo la continuacion del comienzo.
 */
export function compararConModelo(ej: Reescribir, entrada: string): Comparacion {
  if (limpiar(entrada) === '') return { nivel: 'distinta' };
  const completa = limpiar(entrada).startsWith(limpiar(ej.comienzo))
    ? entrada
    : `${ej.comienzo} ${entrada}`;
  const a = comparar(completa, ej.respuestasModelo);
  if (a.nivel === 'exacta') return a;
  const b = comparar(entrada, ej.respuestasModelo);
  if (b.nivel === 'exacta') return b;
  return a.nivel === 'parecida' ? a : b;
}

export function coincideConModelo(ej: Reescribir, entrada: string): boolean {
  return compararConModelo(ej, entrada).nivel === 'exacta';
}
