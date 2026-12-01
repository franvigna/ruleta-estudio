import { describe, expect, it } from 'vitest';
import { rngSecuencia } from '../random';
import type { Completar, Ejercicio, OpcionMultiple, Reescribir, Unir } from '../types';
import {
  coincideConModelo,
  compararConModelo,
  esParCorrecto,
  evaluarCompletar,
  evaluarOpcion,
  prepararUnir,
  resultadoUnir,
  tramosDeTexto,
} from './evaluar';
import { resumirEjercicio } from './resumen';

const completar: Completar = {
  tipo: 'completar',
  id: 'c',
  texto: 'The bridge ___ in 1990 and it ___ since then.',
  huecos: [{ respuestas: ['was built'], pista: 'build' }, { respuestas: ["hasn't changed"] }],
};

const opcion: OpcionMultiple = {
  tipo: 'opcion-multiple',
  id: 'o',
  enunciado: 'A: Thanks! B: ___',
  opciones: ["You're welcome.", 'Yes, please.'],
  correcta: 0,
};

const unir: Unir = {
  tipo: 'unir',
  id: 'u',
  consigna: 'Match.',
  pares: [
    { izquierda: 'give up', derecha: 'stop' },
    { izquierda: 'look after', derecha: 'take care of' },
    { izquierda: 'turn down', derecha: 'refuse' },
  ],
  cantidad: 2,
};

const reescribir: Reescribir = {
  tipo: 'reescribir',
  id: 'r',
  oracion: '"Where do you live?" she asked me.',
  comienzo: 'She asked me',
  respuestasModelo: ['She asked me where I lived.'],
};

describe('completar', () => {
  it('divide el texto en tramos', () => {
    expect(tramosDeTexto(completar.texto)).toHaveLength(3);
  });
  it('evalua cada hueco y el total', () => {
    expect(evaluarCompletar(completar, ['Was built', 'has not changed'])).toEqual({
      correcto: true,
      porHueco: [true, true],
      niveles: ['exacta', 'exacta'],
      nivel: 'exacta',
    });
    expect(evaluarCompletar(completar, ['built', ''])).toEqual({
      correcto: false,
      porHueco: [false, false],
      niveles: ['distinta', 'distinta'],
      nivel: 'distinta',
    });
    // Un error de tipeo en un hueco: parecida, decide el usuario.
    expect(evaluarCompletar(completar, ['was built', 'has not chagned'])).toMatchObject({
      correcto: false,
      niveles: ['exacta', 'parecida'],
      nivel: 'parecida',
    });
    expect(evaluarCompletar(completar, ['was built']).porHueco).toEqual([true, false]);
  });
});

describe('opcion multiple', () => {
  it('es correcta solo la opcion indicada', () => {
    expect(evaluarOpcion(opcion, 0)).toBe(true);
    expect(evaluarOpcion(opcion, 1)).toBe(false);
  });
});

describe('unir', () => {
  it('elige la cantidad pedida con el rng inyectado y mezcla las columnas', () => {
    const t = prepararUnir(unir, rngSecuencia([0]));
    expect(t.pares).toHaveLength(2);
    expect([...t.izquierda].sort()).toEqual(t.pares.map((p) => p.izquierda).sort());
    expect([...t.derecha].sort()).toEqual(t.pares.map((p) => p.derecha).sort());
  });
  it('es determinista con el mismo rng', () => {
    const a = prepararUnir(unir, rngSecuencia([0.3, 0.8, 0.1]));
    const b = prepararUnir(unir, rngSecuencia([0.3, 0.8, 0.1]));
    expect(a).toEqual(b);
  });
  it('usa 5 por defecto y nunca mas que los pares disponibles', () => {
    const sinCantidad: Unir = { tipo: 'unir', id: 'u2', consigna: 'x', pares: unir.pares };
    expect(prepararUnir(sinCantidad, rngSecuencia([0.5])).pares).toHaveLength(3);
  });
  it('reconoce los pares correctos', () => {
    const t = prepararUnir({ ...unir, cantidad: 3 }, rngSecuencia([0.5]));
    expect(esParCorrecto(t, 'give up', 'stop')).toBe(true);
    expect(esParCorrecto(t, 'give up', 'refuse')).toBe(false);
  });
  it('si solo sin errores', () => {
    expect(resultadoUnir(0)).toBe('si');
    expect(resultadoUnir(1)).toBe('no');
  });
});

describe('reescribir', () => {
  it('acepta la oracion completa o solo la continuacion', () => {
    expect(coincideConModelo(reescribir, 'She asked me where I lived')).toBe(true);
    expect(coincideConModelo(reescribir, 'where I lived.')).toBe(true);
    expect(coincideConModelo(reescribir, 'where do I live')).toBe(false);
    expect(coincideConModelo(reescribir, '   ')).toBe(false);
    expect(compararConModelo(reescribir, 'She asked me where I lived')).toEqual({
      nivel: 'exacta',
    });
    expect(compararConModelo(reescribir, 'where I live')).toMatchObject({
      nivel: 'parecida',
      diferencia: { tuya: 'live', esperada: 'lived' },
    });
    expect(compararConModelo(reescribir, '')).toEqual({ nivel: 'distinta' });
  });
});

describe('resumirEjercicio', () => {
  it('cubre todos los tipos', () => {
    const ejemplos: Ejercicio[] = [
      completar,
      opcion,
      unir,
      { ...reescribir, palabraClave: 'ASKED' },
      reescribir,
      {
        tipo: 'comprension',
        id: 'k',
        fuente: 'Ch 1',
        pregunta: 'Why?',
        respuestaModelo: 'Because.',
      },
      { tipo: 'oral', id: 'or', pregunta: 'Do you?', puntosClave: ['a', 'b'] },
      { tipo: 'oral', id: 'or2', pregunta: 'Do you?', puntosClave: ['a'], respuestaModelo: 'Yes.' },
    ];
    const r = ejemplos.map(resumirEjercicio);
    expect(r[0]?.respuestaHtml).toBe("<ul><li>1. was built</li><li>2. hasn't changed</li></ul>");
    expect(r[1]?.respuestaHtml).toBe("<p>You're welcome.</p>");
    expect(r[2]?.respuestaHtml).toContain('give up: stop');
    expect(r[3]?.enunciadoHtml).toContain('(ASKED)');
    expect(r[4]?.enunciadoHtml).not.toContain('(');
    expect(r[5]?.respuestaHtml).toBe('<p>Because.</p>');
    expect(r[6]?.respuestaHtml).toBe('<ul><li>a</li><li>b</li></ul>');
    expect(r[7]?.respuestaHtml).toBe('<p>Yes.</p>');
    expect(resumirEjercicio({ ...opcion, correcta: 9 }).respuestaHtml).toBe('<p></p>');
  });
});
