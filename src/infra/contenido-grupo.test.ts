import { describe, expect, it } from 'vitest';
import { restringirAGrupo } from './contenido-grupo';
import { crearContenidoRepo } from './contenido-repo';

function materia(id: string, grupo?: string) {
  return {
    id,
    nombre: id,
    descripcion: 'd',
    ...(grupo ? { grupo } : {}),
    areas: [{ id: 'aa', nombre: 'A', color: '#111111', colorSuave: '#222222' }],
    temas: [
      {
        id: `${id}-t`,
        nombre: 'T',
        etiquetaCorta: 'T',
        area: 'aa',
        preguntas: [
          {
            id: `${id}-1`,
            tipo: 'flashcard',
            variante: 'teorica',
            enunciado: '<p>E</p>',
            respuesta: '<p>R</p>',
          },
        ],
      },
    ],
  };
}

const item = (id: string, grupo?: string) => ({
  id,
  nombre: id,
  descripcion: 'd',
  ...(grupo ? { grupo } : {}),
  cantidadTemas: 1,
  cantidadPreguntas: 1,
});

const base = crearContenidoRepo({
  catalogo: () =>
    Promise.resolve([item('ingles', 'cambridge'), item('progra', 'unlam'), item('suelta')]),
  materias: {
    ingles: () => Promise.resolve(materia('ingles', 'cambridge')),
    progra: () => Promise.resolve(materia('progra', 'unlam')),
    suelta: () => Promise.resolve(materia('suelta')),
  },
});

describe('restringirAGrupo', () => {
  it('el catalogo y las materias se limitan al grupo', async () => {
    const cambridge = restringirAGrupo(base, 'cambridge');
    expect((await cambridge.catalogo()).map((i) => i.id)).toEqual(['ingles']);
    expect((await cambridge.materia('ingles'))?.id).toBe('ingles');
    expect(await cambridge.materia('progra')).toBeNull();
    expect(await cambridge.materia('suelta')).toBeNull();
    expect(await cambridge.materia('nada')).toBeNull();
  });

  it('la raiz no tiene materias', async () => {
    const raiz = restringirAGrupo(base, null);
    expect(await raiz.catalogo()).toEqual([]);
    expect(await raiz.materia('ingles')).toBeNull();
  });

  it('un grupo sin materias tiene catalogo vacio', async () => {
    expect(await restringirAGrupo(base, 'otro').catalogo()).toEqual([]);
  });
});
