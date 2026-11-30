import type { ComponentType } from 'react';
import type { Ejercicio } from '../../domain/types';
import { registro } from './registro';
import type { EjercicioInteractivo as Interactivo, PropsEjercicio, TipoInteractivo } from './tipos';

export function esInteractivo(e: Ejercicio): e is Interactivo {
  return e.tipo !== 'flashcard';
}

export function evaluacionDe(e: Interactivo): 'auto' | 'autoevaluacion' {
  return registro[e.tipo as TipoInteractivo].evaluacion;
}

/** Delegador: elige el componente del tipo segun el registro. */
export function EjercicioInteractivo(props: PropsEjercicio) {
  const Componente = registro[props.ejercicio.tipo as TipoInteractivo]
    .Componente as ComponentType<PropsEjercicio>;
  return <Componente {...props} />;
}
