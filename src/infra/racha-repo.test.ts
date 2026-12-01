import { describe, expect, it } from 'vitest';
import { claveRacha, crearRachaLocalStorage, crearRachaMemoria } from './racha-repo';

function almacen(inicial: Record<string, string> = {}, fallar = false) {
  const datos = new Map(Object.entries(inicial));
  return {
    datos,
    getItem: (k: string) => {
      if (fallar) throw new Error('bloqueado');
      return datos.get(k) ?? null;
    },
    setItem: (k: string, v: string) => {
      if (fallar) throw new Error('cuota');
      datos.set(k, v);
    },
    removeItem: (k: string) => void datos.delete(k),
  };
}

describe('racha en localStorage', () => {
  it('usa una clave versionada por materia y guarda/lee', () => {
    const a = almacen();
    const repo = crearRachaLocalStorage(a);
    expect(claveRacha('ingles')).toBe('ruleta-estudio:racha:ingles:v1');
    expect(repo.cargar('ingles')).toEqual({ actual: 0, maxima: 0 });
    repo.guardar('ingles', { actual: 2, maxima: 6 });
    expect(JSON.parse(a.datos.get('ruleta-estudio:racha:ingles:v1') ?? '')).toEqual({
      version: 1,
      actual: 2,
      maxima: 6,
    });
    expect(repo.cargar('ingles')).toEqual({ actual: 2, maxima: 6 });
  });

  it('datos invalidos o almacenamiento bloqueado devuelven una racha vacia', () => {
    for (const crudo of ['{roto', 'null', '{"version":2,"actual":1,"maxima":1}']) {
      const repo = crearRachaLocalStorage(almacen({ [claveRacha('m')]: crudo }));
      expect(repo.cargar('m')).toEqual({ actual: 0, maxima: 0 });
    }
    const bloqueado = crearRachaLocalStorage(almacen({}, true));
    expect(bloqueado.cargar('m')).toEqual({ actual: 0, maxima: 0 });
    expect(() => bloqueado.guardar('m', { actual: 1, maxima: 1 })).not.toThrow();
  });

  it('version en memoria', () => {
    const repo = crearRachaMemoria({ m: { actual: 1, maxima: 2 } });
    expect(repo.cargar('m')).toEqual({ actual: 1, maxima: 2 });
    repo.guardar('otra', { actual: 3, maxima: 3 });
    expect(repo.cargar('otra')).toEqual({ actual: 3, maxima: 3 });
  });
});
