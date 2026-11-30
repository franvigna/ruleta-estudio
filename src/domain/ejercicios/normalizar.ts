/**
 * Normalizacion de respuestas escritas en ingles para la autocorreccion.
 * Se ignoran mayusculas, espacios repetidos, puntuacion final, comillas tipograficas
 * y la diferencia entre contraccion y forma larga ("don't" = "do not").
 */

/** Contracciones sin ambiguedad: se expanden siempre. */
const CONTRACCIONES: ReadonlyArray<readonly [RegExp, string]> = [
  [/\bwon't\b/g, 'will not'],
  [/\bshan't\b/g, 'shall not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bain't\b/g, 'am not'],
  [/\b(\w+)n't\b/g, '$1 not'],
  [/\b(\w+)'m\b/g, '$1 am'],
  [/\b(\w+)'re\b/g, '$1 are'],
  [/\b(\w+)'ve\b/g, '$1 have'],
  [/\b(\w+)'ll\b/g, '$1 will'],
  [/\bcan not\b/g, 'cannot'],
];

/** Contracciones ambiguas: cada una admite estas lecturas. */
const AMBIGUAS: Readonly<Record<string, readonly string[]>> = {
  "'s": ["'s", ' is', ' has'],
  "'d": [' would', ' had'],
};

/** Tope de contracciones ambiguas que se expanden (3^4 = 81 variantes como maximo). */
const MAX_AMBIGUAS = 4;

/** Paso comun: minusculas, comillas rectas, espacios y puntuacion final. */
export function limpiar(texto: string): string {
  return texto
    .replace(/[‘’‛′`´]/g, "'")
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[“”„″«»]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^["']+|["']+$/g, '')
    .replace(/[\s.,;:!?"']+$/g, '')
    .replace(/^["']+/g, '')
    .replace(/\s+([.,;:!?])/g, '$1')
    .trim();
}

/** Expande las contracciones sin ambiguedad. */
export function expandirContracciones(texto: string): string {
  let r = texto;
  for (const [patron, reemplazo] of CONTRACCIONES) r = r.replace(patron, reemplazo);
  return r;
}

/**
 * Todas las lecturas normalizadas de un texto. "he's gone" produce
 * {"he's gone", "he is gone", "he has gone"}.
 */
export function variantes(texto: string): ReadonlySet<string> {
  const base = expandirContracciones(limpiar(texto));
  let actuales = [base];
  let expandidas = 0;
  const patron = /\b(\w+)('s|'d)\b/;
  for (;;) {
    const siguientes: string[] = [];
    let cambio = false;
    for (const v of actuales) {
      const m = patron.exec(v);
      if (!m || expandidas >= MAX_AMBIGUAS) {
        siguientes.push(v);
        continue;
      }
      cambio = true;
      const sufijo = m[2] as "'s" | "'d";
      for (const lectura of AMBIGUAS[sufijo] ?? []) {
        // "'s" se conserva con una marca para no volver a expandirlo.
        const reemplazo = lectura === "'s" ? 's' : lectura;
        siguientes.push(v.slice(0, m.index) + m[1] + reemplazo + v.slice(m.index + m[0].length));
      }
    }
    if (!cambio) break;
    expandidas++;
    actuales = siguientes;
  }
  return new Set(actuales.map((v) => v.replace(//g, "'").replace(/\s+/g, ' ').trim()));
}

/** Forma canonica unica (sin resolver ambiguedades), util para mostrar o deduplicar. */
export function normalizar(texto: string): string {
  return expandirContracciones(limpiar(texto)).replace(/\s+/g, ' ').trim();
}
