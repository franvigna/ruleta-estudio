import { describe, expect, it } from 'vitest';
import { comparar, distancia, esErrorDeTipeo, nivelConjunto } from './comparar';

describe('distancia de edicion', () => {
  it('cuenta inserciones, borrados y sustituciones', () => {
    expect(distancia([...'went'], [...'went'])).toBe(0);
    expect(distancia([...'went'], [...'wennt'])).toBe(1);
    expect(distancia([...'kitten'], [...'sitting'])).toBe(3);
    expect(distancia([], [...'abc'])).toBe(3);
    expect(distancia(['a', 'b'], ['b'])).toBe(1);
    expect(distancia([...'changed'], [...'chagned'])).toBe(1);
  });
});

describe('error de tipeo', () => {
  it('tolera una letra en palabras de 4 o mas y dos en palabras largas', () => {
    expect(esErrorDeTipeo('fried', 'fryed')).toBe(true);
    expect(esErrorDeTipeo('colleague', 'coleage')).toBe(true);
    expect(esErrorDeTipeo('colleague', 'college')).toBe(true);
    expect(esErrorDeTipeo('salary', 'salery')).toBe(true);
    expect(esErrorDeTipeo('salary', 'slry')).toBe(false);
  });

  it('las palabras cortas no se toleran (has / had)', () => {
    expect(esErrorDeTipeo('has', 'had')).toBe(false);
    expect(esErrorDeTipeo('in', 'on')).toBe(false);
  });
});

describe('comparar', () => {
  it('exacta cuando coincide normalizado o solo cambian signos internos', () => {
    expect(comparar('Fried.', ['fried'])).toEqual({ nivel: 'exacta' });
    expect(comparar("He doesn't know", ['he does not know'])).toEqual({ nivel: 'exacta' });
    expect(comparar('Yes I do', ['Yes, I do.'])).toEqual({ nivel: 'exacta' });
  });

  it('vacia o muy distinta es distinta', () => {
    expect(comparar('  ', ['fried'])).toEqual({ nivel: 'distinta' });
    expect(comparar('baked', ['fried'])).toEqual({ nivel: 'distinta' });
  });

  it('un error de tipeo en una palabra es parecida y se informa', () => {
    expect(comparar('fryed', ['fried'])).toEqual({
      nivel: 'parecida',
      diferencia: { tuya: 'fryed', esperada: 'fried' },
    });
  });

  it('en respuestas cortas cambiar una palabra no es parecida (gramatica)', () => {
    expect(comparar('has been', ['had been'])).toEqual({ nivel: 'distinta' });
    expect(comparar('on', ['in'])).toEqual({ nivel: 'distinta' });
  });

  it('en oraciones una palabra cambiada, faltante o sobrante es parecida', () => {
    const modelo = ['She asked me where I lived.'];
    expect(comparar('She asked me where I live', modelo)).toMatchObject({
      nivel: 'parecida',
      diferencia: { tuya: 'live', esperada: 'lived' },
    });
    expect(comparar('She asked where I lived', modelo)).toEqual({
      nivel: 'parecida',
      diferencia: { tuya: '', esperada: 'me' },
    });
    expect(comparar('She asked me where I really lived', modelo)).toEqual({
      nivel: 'parecida',
      diferencia: { tuya: 'really', esperada: '' },
    });
    expect(comparar('He told me where I lived', modelo)).toEqual({ nivel: 'distinta' });
    expect(comparar('She asked me where did I live', modelo)).toEqual({ nivel: 'distinta' });
  });

  it('diferencias de espacios o guiones son parecidas', () => {
    expect(comparar('everyday', ['every day'])).toEqual({ nivel: 'parecida' });
    expect(comparar('co worker', ['co-worker'])).toEqual({ nivel: 'parecida' });
  });

  it('prueba todas las respuestas aceptadas y sus contracciones', () => {
    expect(comparar("She's gone hom", ['She has gone home'])).toMatchObject({
      nivel: 'parecida',
    });
    expect(comparar('x', ['a', 'b', 'x.'])).toEqual({ nivel: 'exacta' });
  });
});

describe('nivelConjunto', () => {
  it('distinta domina, despues parecida', () => {
    expect(nivelConjunto(['exacta', 'exacta'])).toBe('exacta');
    expect(nivelConjunto(['exacta', 'parecida'])).toBe('parecida');
    expect(nivelConjunto(['parecida', 'distinta'])).toBe('distinta');
    expect(nivelConjunto([])).toBe('exacta');
  });
});
