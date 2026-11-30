import { describe, expect, it } from 'vitest';
import { claveFiltros, crearFiltrosLocalStorage, crearFiltrosMemoria } from './filtros-repo';

function almacen(inicial: Record<string, string> = {}) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (k: string) => datos.get(k) ?? null,
    setItem: (k: string, v: string) => void datos.set(k, v),
    removeItem: (k: string) => void datos.delete(k),
  };
}

describe('filtros en localStorage', () => {
  it('usa una clave versionada por materia y guarda/lee', () => {
    const a = almacen();
    const repo = crearFiltrosLocalStorage(a);
    expect(claveFiltros('ingles')).toBe('ruleta-estudio:filtros:ingles:v1');
    expect(repo.cargar('ingles')).toBeNull();
    repo.guardar('ingles', ['gramatica', 'libro']);
    expect(JSON.parse(a.datos.get('ruleta-estudio:filtros:ingles:v1') ?? '')).toEqual({
      version: 1,
      secciones: ['gramatica', 'libro'],
    });
    expect(repo.cargar('ingles')).toEqual(['gramatica', 'libro']);
    expect(repo.cargar('otra')).toBeNull();
  });

  it('datos invalidos devuelven null sin romper', () => {
    for (const crudo of ['{roto', 'null', '{"version":2,"secciones":[]}', '{"version":1}']) {
      const repo = crearFiltrosLocalStorage(almacen({ [claveFiltros('m')]: crudo }));
      expect(repo.cargar('m')).toBeNull();
    }
    const repo = crearFiltrosLocalStorage(
      almacen({ [claveFiltros('m')]: '{"version":1,"secciones":["a",3,null,"b"]}' }),
    );
    expect(repo.cargar('m')).toEqual(['a', 'b']);
  });

  it('si el almacen falla no lanza', () => {
    const repo = crearFiltrosLocalStorage({
      getItem: () => {
        throw new Error('bloqueado');
      },
      setItem: () => {
        throw new Error('cuota');
      },
      removeItem: () => {},
    });
    expect(repo.cargar('m')).toBeNull();
    expect(() => repo.guardar('m', ['a'])).not.toThrow();
  });
});

describe('filtros en memoria', () => {
  it('guarda y lee', () => {
    const repo = crearFiltrosMemoria({ m: ['x'] });
    expect(repo.cargar('m')).toEqual(['x']);
    repo.guardar('n', ['y']);
    expect(repo.cargar('n')).toEqual(['y']);
    expect(repo.cargar('z')).toBeNull();
  });
});
