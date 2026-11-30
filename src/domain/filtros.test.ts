import { describe, expect, it } from 'vitest';
import {
  filtrosReducer,
  materiaFiltrada,
  puedeApagar,
  sanearSecciones,
  todasLasSecciones,
} from './filtros';
import { marcar, progresoVacio } from './progreso';
import { rngSecuencia } from './random';
import { azarPendientes } from './seleccion/azar-pendientes';
import { tema } from './testing/fixtures';
import type { Materia } from './types';

const materia: Materia = {
  id: 'ingles',
  nombre: 'Ingles',
  descripcion: 'd',
  filtrosPorSeccion: true,
  areas: [
    { id: 'gramatica', nombre: 'G', color: '#111111', colorSuave: '#222222' },
    { id: 'vocabulario', nombre: 'V', color: '#333333', colorSuave: '#444444' },
    { id: 'libro', nombre: 'L', color: '#555555', colorSuave: '#666666' },
  ],
  temas: [
    tema('pasiva', 'gramatica', ['p1', 'p2']),
    tema('modales', 'gramatica', ['m1']),
    tema('comida', 'vocabulario', ['c1']),
    tema('cap1', 'libro', ['k1']),
  ],
};

describe('sanearSecciones', () => {
  it('sin datos o con datos invalidos activa todas', () => {
    expect(sanearSecciones(materia, null)).toEqual(['gramatica', 'vocabulario', 'libro']);
    expect(sanearSecciones(materia, 'gramatica')).toEqual(todasLasSecciones(materia));
    expect(sanearSecciones(materia, [])).toEqual(todasLasSecciones(materia));
  });
  it('ignora secciones que ya no existen, duplicados y valores raros, y ordena', () => {
    expect(sanearSecciones(materia, ['libro', 'vieja', 3, 'gramatica', 'libro'])).toEqual([
      'gramatica',
      'libro',
    ]);
  });
  it('si ninguna guardada existe, vuelven todas', () => {
    expect(sanearSecciones(materia, ['vieja', 'otra'])).toEqual(todasLasSecciones(materia));
  });
});

describe('filtrosReducer', () => {
  const todas = todasLasSecciones(materia);

  it('apaga y prende manteniendo el orden de materia.json', () => {
    const s1 = filtrosReducer(todas, { tipo: 'alternar', materia, seccion: 'gramatica' });
    expect(s1).toEqual(['vocabulario', 'libro']);
    const s2 = filtrosReducer(s1, { tipo: 'alternar', materia, seccion: 'gramatica' });
    expect(s2).toEqual(['gramatica', 'vocabulario', 'libro']);
  });

  it('no deja apagar el ultimo chip activo', () => {
    const una = ['libro'] as const;
    expect(puedeApagar(una, 'libro')).toBe(false);
    expect(puedeApagar(una, 'gramatica')).toBe(true);
    expect(filtrosReducer(una, { tipo: 'alternar', materia, seccion: 'libro' })).toBe(una);
  });

  it('ignora secciones inexistentes', () => {
    expect(filtrosReducer(todas, { tipo: 'alternar', materia, seccion: 'nope' })).toBe(todas);
  });

  it('todas y cargar', () => {
    expect(filtrosReducer(['libro'], { tipo: 'todas', materia })).toEqual(todas);
    expect(filtrosReducer(todas, { tipo: 'todas', materia })).toBe(todas);
    expect(filtrosReducer(todas, { tipo: 'cargar', materia, guardadas: ['vocabulario'] })).toEqual([
      'vocabulario',
    ]);
  });
});

describe('materiaFiltrada', () => {
  it('deja solo los temas de las secciones activas', () => {
    expect(materiaFiltrada(materia, ['gramatica']).temas.map((t) => t.id)).toEqual([
      'pasiva',
      'modales',
    ]);
  });
  it('sin filtro efectivo devuelve la misma referencia', () => {
    expect(materiaFiltrada(materia, todasLasSecciones(materia))).toBe(materia);
    expect(materiaFiltrada(materia, [])).toBe(materia);
  });

  it('pool filtrado: la estrategia solo sortea temas de la seccion activa', () => {
    const m = materiaFiltrada(materia, ['vocabulario']);
    const ctx = { materia: m, progreso: progresoVacio, anteriorId: null };
    expect(azarPendientes.temasDisponibles(ctx)).toEqual(['comida']);
    for (const r of [0, 0.5, 0.99]) {
      expect(azarPendientes.elegirTema(ctx, rngSecuencia([r]))).toBe('comida');
    }
  });

  it('ruleta con un solo tema pendiente en las secciones activas', () => {
    const m = materiaFiltrada(materia, ['gramatica']);
    const progreso = ['p1', 'p2'].reduce((p, id) => marcar(p, id, 'si'), progresoVacio);
    const ctx = { materia: m, progreso, anteriorId: null };
    expect(azarPendientes.temasDisponibles(ctx)).toEqual(['modales']);
    expect(azarPendientes.elegirTema(ctx, rngSecuencia([0.9]))).toBe('modales');
  });
});
