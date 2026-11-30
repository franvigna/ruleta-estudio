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
  xs.length === 1
    ? p(xs[0] as string)
    : `<ul>${xs.map((x) => `<li>${escaparHtml(x)}</li>`).join('')}</ul>`;

export function resumirEjercicio(e: Ejercicio): ResumenEjercicio {
  switch (e.tipo) {
    case 'flashcard':
      return { enunciadoHtml: e.enunciado, respuestaHtml: e.respuesta };
    case 'definicion':
      return { enunciadoHtml: p(e.definicion), respuestaHtml: lista(e.respuestas) };
    case 'completar':
      return {
        enunciadoHtml: p(e.texto),
        respuestaHtml: lista(e.huecos.map((h, i) => `${i + 1}. ${h.respuestas.join(' / ')}`)),
      };
    case 'opcion-multiple':
      return {
        enunciadoHtml: p(e.enunciado),
        respuestaHtml: p(e.opciones[e.correcta] ?? ''),
      };
    case 'unir':
      return {
        enunciadoHtml: p(e.consigna),
        respuestaHtml: lista(e.pares.map((x) => `${x.izquierda}: ${x.derecha}`)),
      };
    case 'reescribir':
      return {
        enunciadoHtml: p(e.palabraClave ? `${e.oracion} (${e.palabraClave})` : e.oracion),
        respuestaHtml: lista(e.respuestasModelo),
      };
    case 'comprension':
      return { enunciadoHtml: p(e.pregunta), respuestaHtml: p(e.respuestaModelo) };
    case 'oral':
      return {
        enunciadoHtml: p(e.pregunta),
        respuestaHtml: e.respuestaModelo ? p(e.respuestaModelo) : lista(e.puntosClave),
      };
  }
}
