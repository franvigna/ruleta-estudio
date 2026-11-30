import { variantes } from './normalizar';

/**
 * Compara una respuesta con las aceptadas. Coincidencia exacta despues de normalizar.
 * Aislada en un solo lugar para poder sumar coincidencia difusa mas adelante.
 */
export function coincide(entrada: string, aceptadas: readonly string[]): boolean {
  if (entrada.trim() === '') return false;
  const deEntrada = variantes(entrada);
  return aceptadas.some((aceptada) => {
    for (const v of variantes(aceptada)) if (deEntrada.has(v)) return true;
    return false;
  });
}
