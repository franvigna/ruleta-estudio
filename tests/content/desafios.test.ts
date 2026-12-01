import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  ErrorContenido,
  cargarMateria,
  crearResolverVocabulario,
} from '../../scripts/lib/contenido';

const area = (id: string) => ({ id, nombre: id, color: '#111111', colorSuave: '#222222' });

const escrito = {
  id: 'escrito',
  nombre: 'Escrito',
  descripcion: 'd',
  areas: [area('vocabulario'), area('gramatica')],
  temas: [
    {
      id: 'vocabulario-work',
      nombre: 'Work',
      etiquetaCorta: 'Work',
      area: 'vocabulario',
      archivo: 'vocabulario/work.yaml',
    },
    {
      id: 'gramatica-pasiva',
      nombre: 'Pasiva',
      etiquetaCorta: 'Pasiva',
      area: 'gramatica',
      archivo: 'gramatica/pasiva.yaml',
    },
  ],
};

const workYaml = `tema: vocabulario-work
ejercicios:
  - tipo: definicion
    id: vocabulario-work-001
    definicion: "To ask for a job."
    respuestas: ["apply for", "applied for"]
  - tipo: definicion
    id: vocabulario-work-002
    definicion: "To get a better job."
    respuestas: ["get promoted"]
  - tipo: definicion
    id: vocabulario-work-003
    definicion: "Repetida."
    respuestas: ["apply for"]
`;

const pasivaYaml = `tema: gramatica-pasiva
ejercicios:
  - tipo: completar
    id: gramatica-pasiva-001
    texto: It ___ built in 1900.
    huecos:
      - respuestas: [was]
`;

const oralYaml = `tema: orales-work
ejercicios:
  - tipo: oral
    id: orales-work-001
    pregunta: What job would you like?
    puntosClave: ["work"]
`;

function oral(vocabulario: Record<string, string>, temaVocab: string | undefined) {
  return {
    id: 'oral',
    nombre: 'Oral',
    descripcion: 'd',
    desafios: {
      estructuras: {
        nombre: 'Estructura',
        color: '#333333',
        colorSuave: '#444444',
        items: [{ etiqueta: 'Although' }, { etiqueta: 'Present perfect', pista: 'have + p' }],
      },
      ...(Object.keys(vocabulario).length > 0
        ? {
            vocabulario: {
              nombre: 'Palabra',
              color: '#555555',
              colorSuave: '#666666',
              ...vocabulario,
            },
          }
        : {}),
    },
    areas: [area('orales')],
    temas: [
      {
        id: 'orales-work',
        nombre: 'Work',
        etiquetaCorta: 'Work',
        area: 'orales',
        archivo: 'orales/work.yaml',
        ...(temaVocab !== undefined ? { vocabulario: temaVocab } : {}),
      },
    ],
  };
}

describe('desafios del oral en el build', () => {
  let dir = '';
  afterEach(() => {
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  });

  function armar(materiaOral: unknown) {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'desafios-'));
    const archivos: Record<string, string> = {
      'escrito/materia.json': JSON.stringify(escrito),
      'escrito/vocabulario/work.yaml': workYaml,
      'escrito/gramatica/pasiva.yaml': pasivaYaml,
      'oral/materia.json': JSON.stringify(materiaOral),
      'oral/orales/work.yaml': oralYaml,
    };
    for (const [rel, texto] of Object.entries(archivos)) {
      const ruta = path.join(dir, ...rel.split('/'));
      fs.mkdirSync(path.dirname(ruta), { recursive: true });
      fs.writeFileSync(ruta, texto);
    }
    return dir;
  }

  function problemas(fn: () => unknown): string[] {
    try {
      fn();
    } catch (e) {
      if (e instanceof ErrorContenido) return e.problemas;
      throw e;
    }
    return [];
  }

  it('resuelve las palabras desde los ejercicios definicion del area', () => {
    const raiz = armar(oral({ materia: 'escrito', area: 'vocabulario' }, 'vocabulario-work'));
    const m = cargarMateria(path.join(raiz, 'oral'), crearResolverVocabulario(raiz));
    expect(m.desafios?.estructuras.items).toHaveLength(2);
    expect(m.desafios?.vocabulario?.listas).toEqual([
      { tema: 'vocabulario-work', nombre: 'Work', palabras: ['apply for', 'get promoted'] },
    ]);
    expect(m.temas[0]?.vocabulario).toBe('vocabulario-work');
  });

  it('acepta "general" y desafios sin vocabulario', () => {
    const raiz = armar(oral({ materia: 'escrito', area: 'vocabulario' }, 'general'));
    expect(
      cargarMateria(path.join(raiz, 'oral'), crearResolverVocabulario(raiz)).temas[0]?.vocabulario,
    ).toBe('general');
    fs.writeFileSync(path.join(raiz, 'oral', 'materia.json'), JSON.stringify(oral({}, undefined)));
    const m = cargarMateria(path.join(raiz, 'oral'));
    expect(m.desafios?.vocabulario).toBeUndefined();
  });

  it('falla con referencias rotas', () => {
    const raiz = armar(oral({ materia: 'nada', area: 'vocabulario' }, 'vocabulario-work'));
    const resolver = crearResolverVocabulario(raiz);
    expect(problemas(() => cargarMateria(path.join(raiz, 'oral'), resolver))).toEqual([
      expect.stringContaining('desafios.vocabulario: la materia "nada" no existe'),
    ]);

    fs.writeFileSync(
      path.join(raiz, 'oral', 'materia.json'),
      JSON.stringify(oral({ materia: 'escrito', area: 'gramatica' }, undefined)),
    );
    expect(problemas(() => cargarMateria(path.join(raiz, 'oral'), resolver))).toEqual([
      expect.stringContaining('no tiene ejercicios definicion en el area "gramatica"'),
    ]);

    fs.writeFileSync(
      path.join(raiz, 'oral', 'materia.json'),
      JSON.stringify(oral({ materia: 'escrito', area: 'vocabulario' }, 'vocabulario-nada')),
    );
    expect(problemas(() => cargarMateria(path.join(raiz, 'oral'), resolver))).toEqual([
      expect.stringContaining('lista de vocabulario inexistente "vocabulario-nada"'),
    ]);
  });

  it('falla si un tema pide vocabulario sin desafios.vocabulario o sin resolver', () => {
    const raiz = armar(oral({}, 'general'));
    expect(problemas(() => cargarMateria(path.join(raiz, 'oral')))).toEqual([
      expect.stringContaining('pide vocabulario pero la materia no tiene desafios.vocabulario'),
    ]);
    fs.writeFileSync(
      path.join(raiz, 'oral', 'materia.json'),
      JSON.stringify(oral({ materia: 'escrito', area: 'vocabulario' }, undefined)),
    );
    expect(problemas(() => cargarMateria(path.join(raiz, 'oral')))).toEqual([
      expect.stringContaining('falta un resolver de vocabulario'),
    ]);
  });
});
