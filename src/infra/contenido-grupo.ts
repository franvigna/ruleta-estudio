import type { ContenidoRepositorio } from './contenido-repo';

/**
 * Restringe el contenido a un grupo: el catalogo solo lista sus materias y una materia de
 * otro grupo se trata como inexistente. Con grupo null (raiz del sitio) no hay materias.
 */
export function restringirAGrupo(
  repo: ContenidoRepositorio,
  grupo: string | null,
): ContenidoRepositorio {
  return {
    async catalogo() {
      if (grupo === null) return [];
      return (await repo.catalogo()).filter((item) => item.grupo === grupo);
    },
    async materia(id) {
      if (grupo === null) return null;
      const materia = await repo.materia(id);
      return materia?.grupo === grupo ? materia : null;
    },
  };
}
