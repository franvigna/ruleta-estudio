import { Completar } from './completar/Completar';
import { Comprension } from './comprension/Comprension';
import { Definicion } from './definicion/Definicion';
import { OpcionMultiple } from './opcion-multiple/OpcionMultiple';
import { Oral } from './oral/Oral';
import { Reescribir } from './reescribir/Reescribir';
import type { Registro } from './tipos';
import { Unir } from './unir/Unir';

/**
 * Registro de tipos de ejercicio: tipo -> { evaluacion, Componente }.
 * Agregar un tipo es crear features/ejercicios/<tipo>/ y sumarlo aca, sin tocar la
 * ruleta ni el progreso. La logica de evaluacion vive en domain/ejercicios y el
 * esquema en content/schema.ts (las capas no permiten juntarlos en un mismo modulo).
 * La flashcard no figura: se resuelve volteando la tarjeta (features/tarjeta).
 */
export const registro: Registro = {
  definicion: { evaluacion: 'auto', Componente: Definicion },
  completar: { evaluacion: 'auto', Componente: Completar },
  'opcion-multiple': { evaluacion: 'auto', Componente: OpcionMultiple },
  unir: { evaluacion: 'auto', Componente: Unir },
  reescribir: { evaluacion: 'autoevaluacion', Componente: Reescribir },
  comprension: { evaluacion: 'autoevaluacion', Componente: Comprension },
  oral: { evaluacion: 'autoevaluacion', Componente: Oral },
};
