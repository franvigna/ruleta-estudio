import { describe, expect, it } from 'vitest';
import { coincide } from './comparar';
import { expandirContracciones, limpiar, normalizar, variantes } from './normalizar';

describe('limpiar', () => {
  it('pasa a minusculas, colapsa espacios y recorta', () => {
    expect(limpiar('  She   WAS   born ')).toBe('she was born');
  });
  it('quita puntuacion final y comillas que envuelven', () => {
    expect(limpiar('He left.')).toBe('he left');
    expect(limpiar('Really?!')).toBe('really');
    expect(limpiar('"hello"')).toBe('hello');
    expect(limpiar("'ok'.")).toBe('ok');
  });
  it('unifica comillas tipograficas y apostrofos', () => {
    expect(limpiar('I’m here')).toBe("i'm here");
    expect(limpiar('It´s fine')).toBe("it's fine");
    expect(limpiar('“Yes”')).toBe('yes');
  });
  it('quita espacios antes de la puntuacion interna', () => {
    expect(limpiar('Yes , I do')).toBe('yes, i do');
  });
  it('unifica guiones largos', () => {
    expect(limpiar('well—known')).toBe('well-known');
  });
});

describe('expandirContracciones', () => {
  it.each([
    ["don't", 'do not'],
    ["doesn't", 'does not'],
    ["didn't", 'did not'],
    ["isn't", 'is not'],
    ["aren't", 'are not'],
    ["wasn't", 'was not'],
    ["weren't", 'were not'],
    ["haven't", 'have not'],
    ["hasn't", 'has not'],
    ["hadn't", 'had not'],
    ["won't", 'will not'],
    ["shan't", 'shall not'],
    ["can't", 'cannot'],
    ["couldn't", 'could not'],
    ["shouldn't", 'should not'],
    ["wouldn't", 'would not'],
    ["mustn't", 'must not'],
    ["needn't", 'need not'],
    ["ain't", 'am not'],
    ["i'm", 'i am'],
    ["you're", 'you are'],
    ["we've", 'we have'],
    ["they'll", 'they will'],
    ['can not', 'cannot'],
  ])('%s -> %s', (corta, larga) => {
    expect(expandirContracciones(corta)).toBe(larga);
  });
});

describe('variantes', () => {
  it("expande 's como is, has o posesivo", () => {
    expect(variantes("he's gone")).toEqual(new Set(["he's gone", 'he is gone', 'he has gone']));
  });
  it("expande 'd como would o had", () => {
    expect(variantes("I'd known")).toEqual(new Set(['i would known', 'i had known']));
  });
  it('combina varias contracciones ambiguas', () => {
    expect(variantes("she's sure he'd come").size).toBe(6);
  });
  it('limita la cantidad de expansiones', () => {
    const texto = "a's b's c's d's e's";
    expect(variantes(texto).size).toBe(81);
  });
  it('sin contracciones devuelve una sola variante', () => {
    expect(variantes('The house was built')).toEqual(new Set(['the house was built']));
  });
});

describe('normalizar', () => {
  it('limpia y expande', () => {
    expect(normalizar("  I DON'T know. ")).toBe('i do not know');
  });
});

describe('coincide', () => {
  it('acepta mayusculas, espacios y puntuacion final distintos', () => {
    expect(coincide('  WAS   BUILT. ', ['was built'])).toBe(true);
  });
  it('equipara contraccion y forma larga en ambos sentidos', () => {
    expect(coincide('do not like', ["don't like"])).toBe(true);
    expect(coincide("didn't go", ['did not go'])).toBe(true);
    expect(coincide("won't", ['will not'])).toBe(true);
    expect(coincide('cannot swim', ["can't swim"])).toBe(true);
    expect(coincide('can not swim', ['cannot swim'])).toBe(true);
  });
  it("resuelve 's y 'd por cualquiera de sus lecturas", () => {
    expect(coincide("she's finished", ['she has finished'])).toBe(true);
    expect(coincide('she is tired', ["she's tired"])).toBe(true);
    expect(coincide("If I'd known", ['if i had known'])).toBe(true);
    expect(coincide("I'd go", ['I would go'])).toBe(true);
  });
  it('acepta comillas tipograficas', () => {
    expect(coincide('I’ve been', ["I've been"])).toBe(true);
  });
  it('compara contra todas las aceptadas', () => {
    expect(coincide('was completed', ['was built', 'was completed'])).toBe(true);
  });
  it('rechaza respuestas distintas o vacias', () => {
    expect(coincide('is built', ['was built'])).toBe(false);
    expect(coincide('   ', ['was built'])).toBe(false);
    expect(coincide('was build', ['was built'])).toBe(false);
  });
  it('no confunde palabras que contienen la contraccion', () => {
    expect(coincide('he is', ['he has'])).toBe(false);
  });
});

describe('evaluar y resumir', () => {
  it('evaluarDefinicion usa la comparacion normalizada', async () => {
    const { evaluarDefinicion } = await import('./evaluar');
    const ej = { tipo: 'definicion', id: 'd', definicion: 'x', respuestas: ['fried'] } as const;
    expect(evaluarDefinicion(ej, 'Fried.')).toBe(true);
    expect(evaluarDefinicion(ej, 'fry')).toBe(false);
  });
  it('resumirEjercicio escapa el texto plano y deja el HTML de las flashcards', async () => {
    const { resumirEjercicio } = await import('./resumen');
    expect(
      resumirEjercicio({
        tipo: 'definicion',
        id: 'd',
        definicion: 'a <b>',
        respuestas: ['x', 'y&z'],
      }),
    ).toEqual({
      enunciadoHtml: '<p>a &lt;b&gt;</p>',
      respuestaHtml: '<ul><li>x</li><li>y&amp;z</li></ul>',
    });
    expect(
      resumirEjercicio({ tipo: 'definicion', id: 'd', definicion: '"q"', respuestas: ['x'] })
        .respuestaHtml,
    ).toBe('<p>x</p>');
    const f = {
      tipo: 'flashcard',
      id: 'f',
      variante: 'teorica',
      enunciado: '<p>E</p>',
      respuesta: '<p>R</p>',
    } as const;
    expect(resumirEjercicio(f)).toEqual({ enunciadoHtml: '<p>E</p>', respuestaHtml: '<p>R</p>' });
  });
});
