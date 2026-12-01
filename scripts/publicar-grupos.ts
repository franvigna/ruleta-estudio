/**
 * Despues de `vite build`: copia dist/index.html a dist/<grupo>/index.html por cada grupo
 * del catalogo. Asi el sitio responde en <base>/unlam/, <base>/cambridge/, etc., y la app
 * deduce el grupo de la ruta. Los assets usan rutas absolutas (base), sirven igual.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CatalogoSchema } from '../src/content/schema';

export function gruposDelCatalogo(catalogo: unknown): string[] {
  const items = CatalogoSchema.parse(catalogo);
  return [...new Set(items.flatMap((i) => (i.grupo ? [i.grupo] : [])))].sort();
}

export function publicarGrupos(raiz: string): string[] {
  const dist = join(raiz, 'dist');
  const indice = join(dist, 'index.html');
  if (!existsSync(indice)) throw new Error('Falta dist/index.html: correr vite build antes');
  const catalogo: unknown = JSON.parse(
    readFileSync(join(raiz, 'src/content/generated/catalogo.json'), 'utf8'),
  );
  const grupos = gruposDelCatalogo(catalogo);
  for (const grupo of grupos) {
    mkdirSync(join(dist, grupo), { recursive: true });
    copyFileSync(indice, join(dist, grupo, 'index.html'));
  }
  return grupos;
}

if (process.argv[1]?.endsWith('publicar-grupos.ts')) {
  const grupos = publicarGrupos(process.cwd());
  console.log(`Grupos publicados: ${grupos.map((g) => `/${g}/`).join(', ') || '(ninguno)'}`);
}
