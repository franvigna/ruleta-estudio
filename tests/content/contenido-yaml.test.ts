import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { ErrorContenido, cargarMateria } from '../../scripts/lib/contenido';
import { parsearArchivoYaml } from '../../scripts/lib/contenido-yaml';

const ok = `tema: gr-pasiva
ejercicios:
  - tipo: completar
    id: gr-pasiva-001
    texto: The bridge ___ in 1990.
    huecos:
      - respuestas: [was built]
        pista: build
  - tipo: opcion-multiple
    id: gr-pasiva-002
    enunciado: "A: Thanks! B: ___"
    opciones: ["You're welcome.", "Yes, please."]
    correcta: 0
`;

describe('parsearArchivoYaml', () => {
  it('lee un archivo valido con lineas por ejercicio', () => {
    const r = parsearArchivoYaml(ok, 'g/pasiva.yaml');
    expect(r.problemas).toEqual([]);
    expect(r.tema).toBe('gr-pasiva');
    expect(r.ejercicios.map((e) => [e.ejercicio.id, e.linea])).toEqual([
      ['gr-pasiva-001', 3],
      ['gr-pasiva-002', 9],
    ]);
  });

  it('YAML roto: error con archivo y linea', () => {
    const r = parsearArchivoYaml('tema: x\nejercicios:\n  - tipo: completar\n   id: mal', 'a.yaml');
    expect(r.problemas[0]).toMatch(/^a\.yaml:\d+: YAML invalido/);
  });

  it('campo faltante o invalido: archivo, linea, id y campo', () => {
    const r = parsearArchivoYaml(
      `tema: t
ejercicios:
  - tipo: definicion
    id: t-001
    definicion: algo
  - tipo: magia
    id: t-002
  - tipo: opcion-multiple
    id: t-003
    enunciado: E
    opciones: [a, a]
    correcta: 5
`,
      'v.yaml',
    );
    expect(r.problemas).toEqual([
      expect.stringMatching(/^v\.yaml:3 \(id t-001\): campo "respuestas": /),
      'v.yaml:6 (id t-002): campo "tipo": "magia" no es valido (use definicion | completar | opcion-multiple | unir | reescribir | comprension | oral)',
      'v.yaml:8 (id t-003): campo "correcta": 5 no es un indice valido (hay 2 opciones, desde 0)',
      'v.yaml:8 (id t-003): campo "opciones": hay opciones repetidas',
    ]);
    expect(r.ejercicios).toHaveLength(0);
  });

  it('huecos que no coinciden con el texto y pares repetidos', () => {
    const r = parsearArchivoYaml(
      `tema: t
ejercicios:
  - tipo: completar
    id: t-001
    texto: Sin huecos.
    huecos:
      - respuestas: [x]
  - tipo: unir
    id: t-002
    consigna: Match.
    cantidad: 9
    pares:
      - { izquierda: a, derecha: b }
      - { izquierda: a, derecha: b }
`,
      'u.yaml',
    );
    expect(r.problemas).toEqual([
      'u.yaml:3 (id t-001): campo "huecos": el texto tiene 0 "___" y hay 1 huecos',
      'u.yaml:8 (id t-002): campo "pares": hay elementos de la izquierda repetidos',
      'u.yaml:8 (id t-002): campo "pares": hay elementos de la derecha repetidos',
      'u.yaml:8 (id t-002): campo "cantidad": 9 es mayor que la cantidad de pares (2)',
    ]);
  });

  it('raiz invalida, claves desconocidas y lista vacia', () => {
    expect(parsearArchivoYaml('- a', 'r.yaml').problemas).toEqual([
      'r.yaml: debe ser un objeto con "tema" y "ejercicios"',
    ]);
    expect(parsearArchivoYaml('otro: 1\nejercicios: []', 'r.yaml').problemas).toEqual([
      'r.yaml: clave desconocida "otro" en la raiz',
      'r.yaml: falta "tema: <id del tema>"',
      'r.yaml: falta la lista "ejercicios" (o esta vacia)',
    ]);
  });
});

describe('cargarMateria con temas YAML', () => {
  let dir = '';
  afterEach(() => {
    if (dir) fs.rmSync(dir, { recursive: true, force: true });
  });

  function materia(archivos: Record<string, string>) {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruleta-'));
    const raiz = path.join(dir, 'idioma');
    for (const [rel, texto] of Object.entries(archivos)) {
      const ruta = path.join(raiz, ...rel.split('/'));
      fs.mkdirSync(path.dirname(ruta), { recursive: true });
      fs.writeFileSync(ruta, texto);
    }
    return raiz;
  }

  const json = (temas: { id: string; archivo: string }[]) =>
    JSON.stringify({
      id: 'idioma',
      nombre: 'Idioma',
      descripcion: 'd',
      filtrosPorSeccion: true,
      areas: [{ id: 'gramatica', nombre: 'Gramatica', color: '#111111', colorSuave: '#222222' }],
      temas: temas.map((t) => ({ ...t, nombre: t.id, etiquetaCorta: t.id, area: 'gramatica' })),
    });

  it('carga los ejercicios y conserva filtrosPorSeccion', () => {
    const raiz = materia({
      'materia.json': json([{ id: 'gr-pasiva', archivo: 'gramatica/pasiva.yaml' }]),
      'gramatica/pasiva.yaml': ok,
    });
    const m = cargarMateria(raiz);
    expect(m.filtrosPorSeccion).toBe(true);
    expect(m.temas[0]?.preguntas.map((p) => p.tipo)).toEqual(['completar', 'opcion-multiple']);
  });

  it('falla con ids duplicados entre archivos y tema que no coincide', () => {
    const raiz = materia({
      'materia.json': json([
        { id: 'gr-pasiva', archivo: 'gramatica/pasiva.yaml' },
        { id: 'gr-otro', archivo: 'gramatica/otro.yaml' },
      ]),
      'gramatica/pasiva.yaml': ok,
      'gramatica/otro.yaml': ok,
    });
    let error: unknown;
    try {
      cargarMateria(raiz);
    } catch (e) {
      error = e;
    }
    expect(error).toBeInstanceOf(ErrorContenido);
    const problemas = (error as ErrorContenido).problemas;
    expect(problemas).toContain(
      'gramatica/otro.yaml: dice tema "gr-pasiva" pero materia.json espera "gr-otro"'.replace(
        'gramatica/otro.yaml',
        path.join(raiz, 'gramatica', 'otro.yaml').split(path.sep).join('/'),
      ),
    );
    expect(problemas.some((p) => /id de ejercicio duplicado "gr-pasiva-001"/.test(p))).toBe(true);
  });

  it('archivo inexistente y archivo invalido', () => {
    const raiz = materia({
      'materia.json': json([{ id: 'gr-pasiva', archivo: 'gramatica/no-esta.yaml' }]),
    });
    expect(() => cargarMateria(raiz)).toThrow(/apunta a un archivo que no existe/);
  });
});
