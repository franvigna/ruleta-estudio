import { Definicion } from './definicion/Definicion';
import type { Registro } from './tipos';

/**
 * Registro de tipos de ejercicio: tipo -> { evaluacion, Componente }.
 * Agregar un tipo es crear features/ejercicios/<tipo>/ y sumarlo aca, sin tocar la
 * ruleta ni el progreso. La logica de evaluacion vive en domain/ejercicios y el
 * esquema en content/schema.ts (las capas no permiten juntarlos en un mismo modulo).
 * La flashcard no figura: se resuelve volteando la tarjeta (features/tarjeta).
 */
export const registro: Registro = {
  definicion: { evaluacion: 'auto', Componente: Definicion },
};
