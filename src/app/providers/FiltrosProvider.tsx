import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import {
  filtrosReducer,
  materiaFiltrada,
  sanearSecciones,
  sonTodas,
  todasLasSecciones,
  type SeccionesActivas,
} from '../../domain/filtros';
import type { AreaId, Materia } from '../../domain/types';
import { useDependencias } from './DependenciasProvider';

export interface UsoFiltros {
  /** true si la materia muestra chips de seccion (materia.json: filtrosPorSeccion). */
  readonly habilitado: boolean;
  readonly activas: SeccionesActivas;
  /** Materia completa: para progreso, importacion y limpieza de huerfanos. */
  readonly materiaCompleta: Materia;
  /** Solo los temas de las secciones activas: lo que ve la ruleta. */
  readonly materiaVisible: Materia;
  /** true si no hay filtro (se estudia todo). */
  readonly todas: boolean;
  /** Suma o saca esta categoria de las que se estudian. */
  elegir(seccion: AreaId): void;
  /** Volver a estudiar todas las categorias. */
  elegirTodas(): void;
}

const Contexto = createContext<UsoFiltros | null>(null);

/** Estado de los filtros de una materia. Se monta con key={materia.id}. */
export function FiltrosProvider({ materia, children }: { materia: Materia; children: ReactNode }) {
  const { filtrosRepo } = useDependencias();
  const habilitado = materia.filtrosPorSeccion === true;
  const [activas, despachar] = useReducer(filtrosReducer, undefined, () =>
    habilitado
      ? sanearSecciones(materia, filtrosRepo.cargar(materia.id))
      : todasLasSecciones(materia),
  );

  // Persiste cada cambio (y al montar, lo que deja limpio un valor guardado invalido).
  useEffect(() => {
    if (habilitado) filtrosRepo.guardar(materia.id, activas);
  }, [habilitado, filtrosRepo, materia.id, activas]);

  const elegir = useCallback(
    (seccion: AreaId) => despachar({ tipo: 'alternar', materia, seccion }),
    [materia],
  );
  const elegirTodas = useCallback(() => despachar({ tipo: 'todas', materia }), [materia]);

  const valor = useMemo<UsoFiltros>(
    () => ({
      habilitado,
      activas,
      materiaCompleta: materia,
      materiaVisible: habilitado ? materiaFiltrada(materia, activas) : materia,
      todas: sonTodas(materia, activas),
      elegir,
      elegirTodas,
    }),
    [habilitado, activas, materia, elegir, elegirTodas],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useFiltros(): UsoFiltros {
  const v = useContext(Contexto);
  if (!v) throw new Error('Falta <FiltrosProvider>');
  return v;
}
