import type { Definicion } from '../types';
import { coincide } from './comparar';

/** Evaluaciones puras por tipo. Los componentes de features/ejercicios las usan. */

export function evaluarDefinicion(ej: Definicion, entrada: string): boolean {
  return coincide(entrada, ej.respuestas);
}
