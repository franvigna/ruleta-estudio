import { azarPendientes } from '../domain/seleccion/azar-pendientes';
import { restringirAGrupo } from '../infra/contenido-grupo';
import { cargadoresGenerados } from '../infra/contenido-glob';
import { crearContenidoRepo } from '../infra/contenido-repo';
import { crearFiltrosLocalStorage, crearFiltrosMemoria } from '../infra/filtros-repo';
import { crearLocalStorageRepo } from '../infra/local-storage-repo';
import { crearMemoryRepo } from '../infra/memory-repo';
import { crearRachaLocalStorage, crearRachaMemoria } from '../infra/racha-repo';
import { migrarInglesOralV1, migrarV1aV2, type ResultadoMigracion } from '../infra/migraciones';
import type { AlmacenClaveValor } from '../infra/progreso-repo';
import type { Animador } from '../features/ruleta';
import { alcanceDeRuta, materiaDelHash, urlDeGrupo, type Alcance } from './alcance';
import type { Dependencias } from './providers/DependenciasProvider';

export type { Dependencias } from './providers/DependenciasProvider';

const CLAVE_PRUEBA = 'ruleta-estudio:prueba';

/** Devuelve localStorage si se puede escribir en el, o null (Safari privado, cuota, bloqueado). */
function probarAlmacen(w: Window): AlmacenClaveValor | null {
  try {
    const almacen = w.localStorage;
    almacen.setItem(CLAVE_PRUEBA, '1');
    almacen.removeItem(CLAVE_PRUEBA);
    return almacen;
  } catch {
    return null;
  }
}

function crearAnimador(w: Window): Animador {
  return {
    ahora: () => w.performance.now(),
    pedirCuadro: (cb) => w.requestAnimationFrame(cb),
    cancelarCuadro: (id) => w.cancelAnimationFrame(id),
  };
}

function contenidoDe(alcance: Alcance) {
  const completo = crearContenidoRepo(cargadoresGenerados);
  if (alcance.tipo === 'todo') return completo;
  return restringirAGrupo(completo, alcance.tipo === 'grupo' ? alcance.id : null);
}

/**
 * Enlaces de la version anterior (raiz + "#/materia/<id>"): redirige al grupo de esa
 * materia conservando el hash. Devuelve true si redirigio (no hace falta montar la app).
 */
export async function redirigirEnlaceViejo(
  w: Window = window,
  base: string = import.meta.env.BASE_URL,
): Promise<boolean> {
  if (alcanceDeRuta(w.location.pathname, base).tipo !== 'raiz') return false;
  const id = materiaDelHash(w.location.hash);
  if (id === null) return false;
  try {
    const catalogo = await crearContenidoRepo(cargadoresGenerados).catalogo();
    const grupo = catalogo.find((item) => item.id === id)?.grupo;
    if (!grupo) return false;
    w.location.replace(urlDeGrupo(base, grupo, w.location.hash));
    return true;
  } catch {
    return false;
  }
}

/** Unico lugar que arma las dependencias reales (y el unico que puede usar Math.random). */
export function crearDependencias(
  w: Window = window,
  base: string = import.meta.env.BASE_URL,
): Dependencias {
  const alcance = alcanceDeRuta(w.location.pathname, base);
  const almacen = probarAlmacen(w);
  let migracion: ResultadoMigracion = { estado: 'sin-datos' };
  if (almacen) migracion = migrarV1aV2(almacen);
  if (migracion.estado === 'error' || migracion.estado === 'invalido') {
    console.warn('No se pudo migrar el progreso de la version anterior:', migracion);
  }
  if (almacen) {
    const oral = migrarInglesOralV1(almacen);
    if (oral.estado === 'error') console.warn('No se pudo mover el progreso del oral:', oral);
  }
  return {
    progresoRepo: almacen ? crearLocalStorageRepo(almacen) : crearMemoryRepo(),
    persistente: almacen !== null,
    contenido: contenidoDe(alcance),
    alcance,
    rng: () => Math.random(),
    animador: crearAnimador(w),
    reducido: w.matchMedia('(prefers-reduced-motion: reduce)').matches,
    estrategia: azarPendientes,
    filtrosRepo: almacen ? crearFiltrosLocalStorage(almacen) : crearFiltrosMemoria(),
    rachaRepo: almacen ? crearRachaLocalStorage(almacen) : crearRachaMemoria(),
    migracion,
  };
}
