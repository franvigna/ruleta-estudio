import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gruposDelCatalogo, publicarGrupos } from '../../scripts/publicar-grupos';

const item = (id: string, grupo?: string) => ({
  id,
  nombre: id,
  descripcion: 'd',
  ...(grupo ? { grupo } : {}),
  cantidadTemas: 1,
  cantidadPreguntas: 1,
});

describe('publicar grupos', () => {
  it('lista los grupos del catalogo sin repetir', () => {
    expect(
      gruposDelCatalogo([item('a', 'unlam'), item('b', 'cambridge'), item('c', 'unlam'), item('d')]),
    ).toEqual(['cambridge', 'unlam']);
  });

  it('copia dist/index.html a cada grupo', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'grupos-'));
    mkdirSync(join(raiz, 'dist'));
    mkdirSync(join(raiz, 'src/content/generated'), { recursive: true });
    writeFileSync(join(raiz, 'dist/index.html'), '<html>app</html>');
    writeFileSync(
      join(raiz, 'src/content/generated/catalogo.json'),
      JSON.stringify([item('ingles', 'cambridge'), item('progra', 'unlam')]),
    );
    expect(publicarGrupos(raiz)).toEqual(['cambridge', 'unlam']);
    expect(readFileSync(join(raiz, 'dist/cambridge/index.html'), 'utf8')).toBe('<html>app</html>');
    expect(existsSync(join(raiz, 'dist/unlam/index.html'))).toBe(true);
  });

  it('falla con un mensaje claro si no hay build', () => {
    const raiz = mkdtempSync(join(tmpdir(), 'grupos-'));
    expect(() => publicarGrupos(raiz)).toThrow('Falta dist/index.html');
  });
});
