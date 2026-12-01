import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import {
  rachaVacia,
  registrarMarca,
  registroDe,
  type Racha,
  type RegistroRacha,
} from '../../domain/racha';
import type { Marca, MateriaId } from '../../domain/types';
import type { RachaRepositorio } from '../../infra/racha-repo';

type Estado = Readonly<Record<MateriaId, RegistroRacha>>;

type Accion =
  | { tipo: 'cargada'; id: MateriaId; racha: Racha }
  | { tipo: 'marca'; id: MateriaId; presentacion: string; marca: Marca }
  | { tipo: 'reiniciada'; id: MateriaId };

export function rachaReducer(estado: Estado, a: Accion): Estado {
  switch (a.tipo) {
    case 'cargada':
      return estado[a.id] ? estado : { ...estado, [a.id]: registroDe(a.racha) };
    case 'marca': {
      const reg = estado[a.id];
      if (!reg) return estado;
      return { ...estado, [a.id]: registrarMarca(reg, a.presentacion, a.marca) };
    }
    case 'reiniciada':
      return { ...estado, [a.id]: registroDe(rachaVacia) };
  }
}

interface ValorContexto {
  readonly estado: Estado;
  readonly repositorio: RachaRepositorio;
  despachar(a: Accion): void;
}

const Contexto = createContext<ValorContexto | null>(null);

/** Racha de respuestas sabidas seguidas, por materia. Persiste cada cambio. */
export function RachaProvider({
  repositorio,
  children,
}: {
  repositorio: RachaRepositorio;
  children: ReactNode;
}) {
  const [estado, despachar] = useReducer(rachaReducer, {});
  const guardadas = useRef<Estado>({});

  useEffect(() => {
    for (const [id, reg] of Object.entries(estado)) {
      if (guardadas.current[id]?.racha !== reg.racha) repositorio.guardar(id, reg.racha);
    }
    guardadas.current = estado;
  }, [estado, repositorio]);

  const valor = useMemo(() => ({ estado, repositorio, despachar }), [estado, repositorio]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export interface UsoRacha {
  readonly racha: Racha;
  /** Marca de la presentacion indicada; volver a marcar la misma presentacion la reemplaza. */
  registrar(presentacion: string, m: Marca): void;
  reiniciar(): void;
}

export function useRacha(materiaId: MateriaId): UsoRacha {
  const v = useContext(Contexto);
  if (!v) throw new Error('Falta <RachaProvider>');
  const { estado, repositorio, despachar } = v;
  const cargada = estado[materiaId] !== undefined;

  useEffect(() => {
    if (!cargada)
      despachar({ tipo: 'cargada', id: materiaId, racha: repositorio.cargar(materiaId) });
  }, [cargada, despachar, repositorio, materiaId]);

  const registrar = useCallback(
    (presentacion: string, marca: Marca) =>
      despachar({ tipo: 'marca', id: materiaId, presentacion, marca }),
    [despachar, materiaId],
  );
  const reiniciar = useCallback(
    () => despachar({ tipo: 'reiniciada', id: materiaId }),
    [despachar, materiaId],
  );
  return { racha: estado[materiaId]?.racha ?? rachaVacia, registrar, reiniciar };
}
