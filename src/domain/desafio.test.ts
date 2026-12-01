import { describe, expect, it } from 'vitest';
import {
  AREA_ESTRUCTURAS,
  AREA_VOCABULARIO,
  areasDeDesafio,
  girarRueda,
  nombreListaVocabulario,
  poolVocabulario,
  recortar,
  resultadoRueda,
  ruedaInicial,
  sectoresEstructuras,
  sectoresVocabulario,
  terminarRueda,
  tieneDesafio,
} from './desafio';
import { rngSecuencia } from './random';
import { materia, pregunta, tema } from './testing/fixtures';
import type { Desafios, Ejercicio, Materia, Tema } from './types';

const desafios: Desafios = {
  estructuras: {
    nombre: 'Estructura',
    color: '#111111',
    colorSuave: '#222222',
    items: [
      { etiqueta: 'Present perfect continuous', corta: 'Pres. perf. cont.', pista: 'have been' },
      { etiqueta: 'Although' },
      { etiqueta: 'Passive voice', pista: 'be + participio' },
    ],
  },
  vocabulario: {
    nombre: 'Palabra',
    color: '#333333',
    colorSuave: '#444444',
    materia: 'ingles',
    area: 'vocabulario',
    listas: [
      { tema: 'vocabulario-work', nombre: 'Work', palabras: ['apply for', 'get promoted'] },
      { tema: 'vocabulario-money', nombre: 'Money', palabras: ['afford', 'apply for'] },
    ],
  },
};

const conDesafios = (d: Desafios | undefined = desafios): Materia => ({
  ...materia([tema('t1', 'CC', ['a1'])]),
  ...(d ? { desafios: d } : {}),
});
const temaVoc = (vocabulario?: string): Tema => ({
  ...tema('orales-work', 'CC', ['x']),
  ...(vocabulario !== undefined ? { vocabulario } : {}),
});
const oral: Ejercicio = { id: 'o1', tipo: 'oral', pregunta: 'Talk', puntosClave: ['a'] };
const comprension: Ejercicio = {
  id: 'c1',
  tipo: 'comprension',
  fuente: 'Ch 1',
  pregunta: 'Why?',
  respuestaModelo: 'Because.',
};

describe('desafio', () => {
  it('solo aplica a orales y comprension en materias con desafios', () => {
    expect(tieneDesafio(conDesafios(), oral)).toBe(true);
    expect(tieneDesafio(conDesafios(), comprension)).toBe(true);
    expect(tieneDesafio(conDesafios(), pregunta('f'))).toBe(false);
    expect(tieneDesafio(materia([]), oral)).toBe(false);
  });

  it('registra un area por ruleta de desafio', () => {
    expect(areasDeDesafio(conDesafios()).map((a) => a.id)).toEqual([
      AREA_ESTRUCTURAS,
      AREA_VOCABULARIO,
    ]);
    const soloEstructuras: Desafios = { estructuras: desafios.estructuras };
    expect(areasDeDesafio(conDesafios(soloEstructuras)).map((a) => a.color)).toEqual(['#111111']);
    expect(areasDeDesafio(materia([]))).toEqual([]);
  });

  it('arma sectores de estructuras con texto corto y pista', () => {
    const s = sectoresEstructuras(conDesafios());
    expect(s.map((x) => x.etiquetaCorta)).toEqual([
      'Pres. perf. cont.',
      'Although',
      'Passive voice',
    ]);
    expect(s[0]?.texto).toBe('Present perfect continuous');
    expect(s[0]?.pista).toBe('have been');
    expect(s[1]?.pista).toBeUndefined();
    expect(sectoresEstructuras(materia([]))).toEqual([]);
  });

  it('recorta etiquetas largas', () => {
    expect(recortar('corto')).toBe('corto');
    expect(recortar('be made redundant at work', 10)).toBe('be made...');
  });

  it('elige el vocabulario del tema, el general o ninguno', () => {
    const m = conDesafios();
    expect(poolVocabulario(m, temaVoc('vocabulario-work'))).toEqual(['apply for', 'get promoted']);
    expect(poolVocabulario(m, temaVoc('general'))).toEqual(['apply for', 'get promoted', 'afford']);
    expect(poolVocabulario(m, temaVoc())).toBeNull();
    expect(poolVocabulario(m, temaVoc('vocabulario-nada'))).toBeNull();
    expect(poolVocabulario(materia([]), temaVoc('general'))).toBeNull();
    expect(nombreListaVocabulario(m, temaVoc('vocabulario-money'))).toBe('Money');
    expect(nombreListaVocabulario(m, temaVoc('general'))).toBe('Todo el vocabulario');
    expect(nombreListaVocabulario(m, temaVoc())).toBeNull();
    expect(nombreListaVocabulario(m, temaVoc('vocabulario-nada'))).toBeNull();
  });

  it('muestrea hasta el maximo de sectores de vocabulario', () => {
    const pool = Array.from({ length: 30 }, (_, i) => `w${i}`);
    const s = sectoresVocabulario(pool, rngSecuencia([0.3, 0.7, 0.1]), 12);
    expect(s).toHaveLength(12);
    expect(new Set(s.map((x) => x.texto)).size).toBe(12);
    expect(s.every((x) => x.area === AREA_VOCABULARIO)).toBe(true);
    expect(sectoresVocabulario(['a', 'b'], rngSecuencia([0.5]))).toHaveLength(2);
  });

  it('gira hacia un sector al azar y termina en el ganador', () => {
    const sectores = sectoresEstructuras(conDesafios());
    const inicial = ruedaInicial(sectores);
    expect(resultadoRueda(inicial)).toBeNull();
    expect(terminarRueda(inicial)).toBe(inicial);

    const girando = girarRueda(inicial, false, rngSecuencia([0.5, 0.5, 0.5]));
    expect(girando.giro?.indice).toBe(1);
    expect(girarRueda(girando, false, rngSecuencia([0]))).toBe(girando);

    const fin = terminarRueda(girando);
    expect(fin.giro).toBeNull();
    expect(fin.ganador).toBe(1);
    expect(fin.rot).toBe((girando.giro?.desde ?? 0) + (girando.giro?.delta ?? 0));
    expect(resultadoRueda(fin)?.texto).toBe('Although');
  });

  it('puede cambiar los sectores al girar y no gira sin sectores', () => {
    const otra = sectoresVocabulario(['x', 'y'], rngSecuencia([0]));
    const r = girarRueda(ruedaInicial([]), true, rngSecuencia([0.9, 0.5]), otra);
    expect(r.sectores).toBe(otra);
    expect(r.giro?.indice).toBe(1);
    const vacia = ruedaInicial([]);
    expect(girarRueda(vacia, true, rngSecuencia([0]))).toBe(vacia);
  });
});
