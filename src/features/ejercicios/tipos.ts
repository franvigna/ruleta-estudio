import type { ComponentType } from 'react';
import type { Rng } from '../../domain/random';
import type { Ejercicio, Marca } from '../../domain/types';

/** Lo que informa un componente de ejercicio al resolverse. */
export type ResultadoEjercicio =
  /** La app corrigio sola: la marca se guarda sin intervencion. */
  | { readonly modo: 'auto'; readonly marca: Marca }
  /**
   * Marca el usuario: se mostro la respuesta modelo, o en un tipo autocorregido la
   * respuesta fue muy parecida a la esperada.
   */
  | { readonly modo: 'autoevaluacion' };

/** Tipos que se resuelven dentro de la tarjeta. La flashcard se voltea y no pasa por aca. */
export type TipoInteractivo = Exclude<Ejercicio['tipo'], 'flashcard'>;
export type EjercicioInteractivo = Extract<Ejercicio, { tipo: TipoInteractivo }>;
export type EjercicioDe<T extends TipoInteractivo> = Extract<Ejercicio, { tipo: T }>;

/**
 * Contrato de todo componente de ejercicio. El estado de lo que escribe el usuario es
 * local al componente; se monta con key por presentacion, asi cada vez arranca vacio.
 */
export interface PropsEjercicio<E extends EjercicioInteractivo = EjercicioInteractivo> {
  readonly ejercicio: E;
  /** Azar inyectado (por ejemplo, para elegir y mezclar los pares de "unir"). */
  readonly rng: Rng;
  /** Marca guardada para este ejercicio, si la hay. */
  readonly marca: Marca | undefined;
  alResolver(resultado: ResultadoEjercicio): void;
  /** "Marcar como correcta de todos modos" despues de una autocorreccion negativa. */
  alMarcarCorrecta(): void;
}

export interface EntradaRegistro<T extends TipoInteractivo> {
  /** auto: la app pone si/no. autoevaluacion: el usuario marca despues de ver el modelo. */
  readonly evaluacion: 'auto' | 'autoevaluacion';
  readonly Componente: ComponentType<PropsEjercicio<EjercicioDe<T>>>;
}

/** Un tipo nuevo que no se registra rompe la compilacion. */
export type Registro = { readonly [T in TipoInteractivo]: EntradaRegistro<T> };
