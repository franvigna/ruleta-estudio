import type { Marca } from './types';

/** Respuestas sabidas seguidas: la racha en curso y el record. */
export interface Racha {
  readonly actual: number;
  readonly maxima: number;
}

export const rachaVacia: Racha = { actual: 0, maxima: 0 };

/**
 * Racha mas el estado previo a la presentacion en curso. Si el usuario cambia la marca
 * de una misma presentacion (por ejemplo, "Marcar como correcta de todos modos"), la
 * marca nueva reemplaza a la anterior en lugar de contarse dos veces.
 */
export interface RegistroRacha {
  readonly racha: Racha;
  readonly presentacion: string | null;
  readonly antes: Racha;
}

export function registroDe(racha: Racha): RegistroRacha {
  return { racha, presentacion: null, antes: racha };
}

function sumar(r: Racha, m: Marca): Racha {
  const actual = m === 'si' ? r.actual + 1 : 0;
  return { actual, maxima: Math.max(r.maxima, actual) };
}

/** Aplica la marca de una presentacion (una vez que se muestra una pregunta). */
export function registrarMarca(reg: RegistroRacha, presentacion: string, m: Marca): RegistroRacha {
  const antes = reg.presentacion === presentacion ? reg.antes : reg.racha;
  return { racha: sumar(antes, m), presentacion, antes };
}

/** Sanea un valor leido de afuera: enteros no negativos y maxima >= actual. */
export function sanearRacha(valor: unknown): Racha {
  if (typeof valor !== 'object' || valor === null) return rachaVacia;
  const { actual, maxima } = valor as Record<string, unknown>;
  const entero = (n: unknown) => (typeof n === 'number' && Number.isInteger(n) && n >= 0 ? n : 0);
  const a = entero(actual);
  return { actual: a, maxima: Math.max(a, entero(maxima)) };
}
