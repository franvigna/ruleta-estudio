import { variantes } from './normalizar';

/**
 * Compara una respuesta con las aceptadas. Coincidencia exacta despues de normalizar.
 */
export function coincide(entrada: string, aceptadas: readonly string[]): boolean {
  if (entrada.trim() === '') return false;
  const deEntrada = variantes(entrada);
  return aceptadas.some((aceptada) => {
    for (const v of variantes(aceptada)) if (deEntrada.has(v)) return true;
    return false;
  });
}

export type NivelCoincidencia = 'exacta' | 'parecida' | 'distinta';

/** Unica diferencia encontrada entre lo escrito y una respuesta aceptada. */
export interface Diferencia {
  /** Lo que escribio el usuario en ese lugar ('' si le falta una palabra). */
  readonly tuya: string;
  /** Lo que dice la respuesta aceptada ('' si sobra una palabra). */
  readonly esperada: string;
}

export interface Comparacion {
  readonly nivel: NivelCoincidencia;
  /** Solo en "parecida", cuando la diferencia es de una palabra. */
  readonly diferencia?: Diferencia;
}

/** Cantidad minima de palabras para tolerar una palabra cambiada, de mas o de menos. */
export const MIN_PALABRAS_ORACION = 4;

function palabras(texto: string): string[] {
  return texto
    .replace(/[.,;:!?"]/g, ' ')
    .split(' ')
    .filter((p) => p !== '');
}

/**
 * Distancia de edicion entre dos secuencias: inserciones, borrados, sustituciones y
 * transposiciones de elementos vecinos ("chagned" esta a 1 de "changed").
 */
export function distancia<T>(a: readonly T[], b: readonly T[]): number {
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    const fila: number[] = [];
    for (let j = 0; j <= b.length; j++) {
      if (i === 0 || j === 0) {
        fila.push(i + j);
        continue;
      }
      const costo = a[i - 1] === b[j - 1] ? 0 : 1;
      const arriba = d[i - 1] ?? [];
      let v = Math.min((arriba[j] ?? 0) + 1, (fila[j - 1] ?? 0) + 1, (arriba[j - 1] ?? 0) + costo);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, (d[i - 2]?.[j - 2] ?? 0) + 1);
      }
      fila.push(v);
    }
    d.push(fila);
  }
  return d[a.length]?.[b.length] ?? 0;
}

/** Error de tipeo: palabras de 4 letras o mas que difieren en una letra (dos si son largas). */
export function esErrorDeTipeo(a: string, b: string): boolean {
  if (Math.min(a.length, b.length) < 4) return false;
  const tope = Math.max(a.length, b.length) >= 8 ? 2 : 1;
  return distancia([...a], [...b]) <= tope;
}

/**
 * Si las listas difieren en exactamente una palabra (cambiada, faltante o sobrante),
 * devuelve esa diferencia.
 */
function unaPalabra(tuyas: readonly string[], esperadas: readonly string[]): Diferencia | null {
  if (Math.abs(tuyas.length - esperadas.length) > 1) return null;
  let i = 0;
  while (i < tuyas.length && i < esperadas.length && tuyas[i] === esperadas[i]) i++;
  let ft = tuyas.length - 1;
  let fe = esperadas.length - 1;
  while (ft >= i && fe >= i && tuyas[ft] === esperadas[fe]) {
    ft--;
    fe--;
  }
  const medioTuyo = tuyas.slice(i, ft + 1);
  const medioEsperado = esperadas.slice(i, fe + 1);
  if (medioTuyo.length > 1 || medioEsperado.length > 1) return null;
  if (medioTuyo.length === 0 && medioEsperado.length === 0) return null;
  return { tuya: medioTuyo[0] ?? '', esperada: medioEsperado[0] ?? '' };
}

function compararPar(entrada: string, aceptada: string): Comparacion {
  const tuyas = palabras(entrada);
  const esperadas = palabras(aceptada);
  if (tuyas.join(' ') === esperadas.join(' ')) return { nivel: 'exacta' };
  const sinSeparadores = (t: string) => t.replace(/[\s.,;:!?"'-]/g, '');
  if (sinSeparadores(entrada) === sinSeparadores(aceptada)) return { nivel: 'parecida' };
  const dif = unaPalabra(tuyas, esperadas);
  if (!dif) return { nivel: 'distinta' };
  const tipeo = dif.tuya !== '' && dif.esperada !== '' && esErrorDeTipeo(dif.tuya, dif.esperada);
  const oracion = Math.max(tuyas.length, esperadas.length) >= MIN_PALABRAS_ORACION;
  return tipeo || oracion ? { nivel: 'parecida', diferencia: dif } : { nivel: 'distinta' };
}

/**
 * Como `coincide`, pero distingue tres niveles. "parecida" cubre un error de tipeo en
 * una palabra, diferencias de espacios o signos, y en oraciones (4 palabras o mas) una
 * palabra cambiada, faltante o sobrante. La decision final de "parecida" es del usuario.
 */
export function comparar(entrada: string, aceptadas: readonly string[]): Comparacion {
  if (entrada.trim() === '') return { nivel: 'distinta' };
  if (coincide(entrada, aceptadas)) return { nivel: 'exacta' };
  const deEntrada = [...variantes(entrada)];
  let parecida: Comparacion | null = null;
  for (const aceptada of aceptadas) {
    for (const esperada of variantes(aceptada)) {
      for (const tuya of deEntrada) {
        const r = compararPar(tuya, esperada);
        if (r.nivel === 'exacta') return r;
        if (
          r.nivel === 'parecida' &&
          (parecida === null || (!parecida.diferencia && r.diferencia))
        ) {
          parecida = r;
        }
      }
    }
  }
  return parecida ?? { nivel: 'distinta' };
}

/** Combina varios niveles (por ejemplo, los huecos de "completar"). */
export function nivelConjunto(niveles: readonly NivelCoincidencia[]): NivelCoincidencia {
  if (niveles.some((n) => n === 'distinta')) return 'distinta';
  if (niveles.some((n) => n === 'parecida')) return 'parecida';
  return 'exacta';
}
