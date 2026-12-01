import { createContext, useContext, type ReactNode } from 'react';
import type { Rng } from '../../domain/random';
import type { EstrategiaSeleccion } from '../../domain/seleccion/estrategia';
import type { ContenidoRepositorio } from '../../infra/contenido-repo';
import type { FiltrosRepositorio } from '../../infra/filtros-repo';
import type { ProgresoRepositorio } from '../../infra/progreso-repo';
import type { RachaRepositorio } from '../../infra/racha-repo';
import type { ResultadoMigracion } from '../../infra/migraciones';
import type { Animador } from '../../features/ruleta';
import type { Alcance } from '../alcance';

export interface Dependencias {
  readonly progresoRepo: ProgresoRepositorio;
  /** false si el almacenamiento no esta disponible (se usa memoria). */
  readonly persistente: boolean;
  readonly contenido: ContenidoRepositorio;
  /** Grupo del sitio segun la ruta (o la raiz, sin materias). */
  readonly alcance: Alcance;
  readonly rng: Rng;
  readonly animador: Animador;
  /** prefers-reduced-motion, leido una sola vez al iniciar. */
  readonly reducido: boolean;
  readonly estrategia: EstrategiaSeleccion<unknown>;
  /** Secciones activas por materia (preferencia de la ruleta). */
  readonly filtrosRepo: FiltrosRepositorio;
  /** Racha de respuestas sabidas seguidas por materia. */
  readonly rachaRepo: RachaRepositorio;
  readonly migracion: ResultadoMigracion;
}

export type DependenciasDeUi = Pick<
  Dependencias,
  'contenido' | 'alcance' | 'rng' | 'animador' | 'reducido' | 'estrategia' | 'filtrosRepo'
>;

const Contexto = createContext<DependenciasDeUi | null>(null);

export function DependenciasProvider({
  deps,
  children,
}: {
  deps: DependenciasDeUi;
  children: ReactNode;
}) {
  return <Contexto.Provider value={deps}>{children}</Contexto.Provider>;
}

export function useDependencias(): DependenciasDeUi {
  const v = useContext(Contexto);
  if (!v) throw new Error('Falta <DependenciasProvider>');
  return v;
}
