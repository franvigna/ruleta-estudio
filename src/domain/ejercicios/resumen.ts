import type { Ejercicio } from '../types';

/** Enunciado y respuesta de cualquier ejercicio como HTML seguro, para listados. */
export interface ResumenEjercicio {
  readonly enunciadoHtml: string;
  readonly respuestaHtml: string;
}

export function escaparHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const p = (s: string) => `<p>${escaparHtml(s)}</p>`;
const lista = (xs: readonly string[]) =>
  xs.length === 1 ? p(xs[0] as string) : `<ul>${xs.map((x) => `<li>${escaparHtml(x)}</li>`).join('')}</ul>`;

export function resumirEjercicio(e: Ejercicio): ResumenEjercicio {
  switch (e.tipo) {
    case 'flashcard':
      return { enunciadoHtml: e.enunciado, respuestaHtml: e.respuesta };
    case 'definicion':
      return { enunciadoHtml: p(e.definicion), respuestaHtml: lista(e.respuestas) };
  }
}
