import type { MateriaId } from '../domain/types';

/**
 * Que materias ve el sitio segun su ruta. El sitio se publica una vez por grupo
 * (<base>/unlam/, <base>/cambridge/) y la raiz no muestra materias.
 * - todo: sin restriccion (tests y herramientas).
 * - raiz: la ruta base, sin grupo: no hay catalogo.
 * - grupo: solo las materias de ese grupo.
 */
export type Alcance =
  | { readonly tipo: 'todo' }
  | { readonly tipo: 'raiz' }
  | { readonly tipo: 'grupo'; readonly id: string };

/** Primer segmento de la ruta despues de la base. "/ruleta-estudio/cambridge/" -> cambridge. */
export function alcanceDeRuta(pathname: string, base: string): Alcance {
  const baseNormal = base.endsWith('/') ? base : `${base}/`;
  const resto = pathname.startsWith(baseNormal)
    ? pathname.slice(baseNormal.length)
    : pathname.replace(/^\/+/, '');
  const segmento = resto.split('/')[0] ?? '';
  if (segmento === '' || segmento === 'index.html') return { tipo: 'raiz' };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(segmento)) return { tipo: 'raiz' };
  return { tipo: 'grupo', id: segmento };
}

/** Id de materia de un hash de la version anterior ("#/materia/ingles/progreso"). */
export function materiaDelHash(hash: string): MateriaId | null {
  const m = /^#\/materia\/([^/?#]+)/.exec(hash);
  if (!m?.[1]) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}

/** URL del grupo conservando el hash, para redirigir enlaces viejos de la raiz. */
export function urlDeGrupo(base: string, grupo: string, hash: string): string {
  const baseNormal = base.endsWith('/') ? base : `${base}/`;
  return `${baseNormal}${grupo}/${hash}`;
}
