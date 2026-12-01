import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MateriaFuenteSchema } from '../src/content/schema';
import { archivosHuerfanos, buscarLatex } from './lib/chequeos';
import {
  ErrorContenido,
  cargarMateria,
  crearResolverVocabulario,
  listarMaterias,
} from './lib/contenido';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dirMaterias = join(raiz, 'content', 'materias');

function referenciados(dirMateria: string): string[] {
  try {
    const json: unknown = JSON.parse(readFileSync(join(dirMateria, 'materia.json'), 'utf8'));
    const r = MateriaFuenteSchema.safeParse(json);
    return r.success ? r.data.temas.map((t) => t.archivo) : [];
  } catch {
    return [];
  }
}

/** Rutas relativas ("seccion/tema.yaml") de los .yaml de una materia. */
function listarYaml(dirMateria: string, sub = ''): string[] {
  const base = join(dirMateria, sub);
  if (!existsSync(base)) return [];
  const salida: string[] = [];
  for (const d of readdirSync(base, { withFileTypes: true })) {
    const rel = sub ? `${sub}/${d.name}` : d.name;
    if (d.isDirectory()) {
      if (rel !== 'temas') salida.push(...listarYaml(dirMateria, rel));
    } else if (d.name.endsWith('.yaml') || d.name.endsWith('.yml')) {
      salida.push(rel);
    }
  }
  return salida.sort();
}

function main(): number {
  const ids = listarMaterias(dirMaterias);
  if (ids.length === 0) {
    console.error(`No hay materias en ${dirMaterias}`);
    return 1;
  }
  let hayProblemas = false;
  let temas = 0;
  let preguntas = 0;

  for (const id of ids) {
    const dir = join(dirMaterias, id);
    const problemas: string[] = [];
    try {
      const m = cargarMateria(dir, crearResolverVocabulario(dirMaterias));
      temas += m.temas.length;
      preguntas += m.temas.reduce((acc, t) => acc + t.preguntas.length, 0);
    } catch (e) {
      if (e instanceof ErrorContenido) problemas.push(...e.problemas);
      else throw e;
    }

    // YAML: cualquier .yaml dentro de la carpeta de la materia (en subcarpetas de seccion).
    const yamlEnDisco = listarYaml(dir);
    for (const h of archivosHuerfanos(yamlEnDisco, referenciados(dir))) {
      problemas.push(`${h}: archivo huerfano (no esta en materia.json)`);
    }
    for (const f of yamlEnDisco) {
      const texto = readFileSync(join(dir, ...f.split('/')), 'utf8');
      for (const h of buscarLatex(texto)) {
        problemas.push(`${f}:${h.linea}: LaTeX no soportado: ${h.fragmento}`);
      }
    }

    const dirTemas = join(dir, 'temas');
    const enDisco = existsSync(dirTemas)
      ? readdirSync(dirTemas)
          .filter((f) => f.endsWith('.md'))
          .sort()
      : [];
    for (const h of archivosHuerfanos(enDisco, referenciados(dir))) {
      problemas.push(`temas/${h}: archivo huerfano (no esta en materia.json)`);
    }
    for (const f of enDisco) {
      const texto = readFileSync(join(dirTemas, f), 'utf8');
      for (const h of buscarLatex(texto)) {
        problemas.push(`temas/${f}:${h.linea}: LaTeX no soportado: ${h.fragmento}`);
      }
    }

    if (problemas.length > 0) {
      hayProblemas = true;
      console.error(`${id}:`);
      for (const p of problemas) console.error(`  ${p}`);
    }
  }

  if (hayProblemas) return 1;
  console.log(`OK: ${ids.length} materias, ${temas} temas, ${preguntas} preguntas`);
  return 0;
}

process.exit(main());
