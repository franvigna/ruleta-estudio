import { isMap, isSeq, LineCounter, parseDocument } from 'yaml';
import {
  EjercicioYamlSchema,
  TIPOS_YAML,
  type EjercicioContenido,
} from '../../src/content/schema.ts';

/**
 * Archivo de tema en YAML (tipos de ejercicio de texto plano):
 *
 *   tema: <id del tema>
 *   ejercicios:
 *     - tipo: completar
 *       id: <id estable>
 *       ...
 *
 * Los mensajes de error indican archivo:linea, id y campo.
 */

export interface EjercicioYamlParseado {
  ejercicio: EjercicioContenido;
  linea: number;
}

export interface ArchivoYamlParseado {
  tema: string | undefined;
  ejercicios: EjercicioYamlParseado[];
  problemas: string[];
}

const CLAVES_RAIZ = new Set(['tema', 'ejercicios']);
const MARCA_HUECO = '___';

function primeraLinea(s: string): string {
  return s.split('\n')[0] ?? s;
}

/** Reglas que el esquema no expresa: coherencia entre campos. */
function chequeosSemanticos(e: EjercicioContenido): string[] {
  const p: string[] = [];
  switch (e.tipo) {
    case 'completar': {
      const n = e.texto.split(MARCA_HUECO).length - 1;
      if (n !== e.huecos.length) {
        p.push(
          `campo "huecos": el texto tiene ${n} "${MARCA_HUECO}" y hay ${e.huecos.length} huecos`,
        );
      }
      break;
    }
    case 'opcion-multiple':
      if (e.correcta >= e.opciones.length) {
        p.push(
          `campo "correcta": ${e.correcta} no es un indice valido (hay ${e.opciones.length} opciones, desde 0)`,
        );
      }
      if (new Set(e.opciones).size !== e.opciones.length)
        p.push('campo "opciones": hay opciones repetidas');
      break;
    case 'unir': {
      const izq = e.pares.map((x) => x.izquierda);
      const der = e.pares.map((x) => x.derecha);
      if (new Set(izq).size !== izq.length)
        p.push('campo "pares": hay elementos de la izquierda repetidos');
      if (new Set(der).size !== der.length)
        p.push('campo "pares": hay elementos de la derecha repetidos');
      if (e.cantidad !== undefined && e.cantidad > e.pares.length) {
        p.push(
          `campo "cantidad": ${e.cantidad} es mayor que la cantidad de pares (${e.pares.length})`,
        );
      }
      break;
    }
    default:
      break;
  }
  return p;
}

export function parsearArchivoYaml(texto: string, archivo: string): ArchivoYamlParseado {
  const problemas: string[] = [];
  const lc = new LineCounter();
  const doc = parseDocument(texto, { lineCounter: lc, uniqueKeys: true });
  if (doc.errors.length > 0) {
    for (const e of doc.errors) {
      const linea = e.linePos?.[0]?.line;
      problemas.push(
        `${archivo}${linea ? `:${linea}` : ''}: YAML invalido: ${primeraLinea(e.message)}`,
      );
    }
    return { tema: undefined, ejercicios: [], problemas };
  }

  const raiz = doc.contents;
  if (!isMap(raiz)) {
    return {
      tema: undefined,
      ejercicios: [],
      problemas: [`${archivo}: debe ser un objeto con "tema" y "ejercicios"`],
    };
  }
  const datos = doc.toJS() as Record<string, unknown>;
  for (const clave of Object.keys(datos)) {
    if (!CLAVES_RAIZ.has(clave))
      problemas.push(`${archivo}: clave desconocida "${clave}" en la raiz`);
  }
  const tema =
    typeof datos['tema'] === 'string' && datos['tema'] !== '' ? datos['tema'] : undefined;
  if (tema === undefined) problemas.push(`${archivo}: falta "tema: <id del tema>"`);

  const nodo = raiz.get('ejercicios', true);
  const lista = datos['ejercicios'];
  if (!isSeq(nodo) || !Array.isArray(lista) || lista.length === 0) {
    problemas.push(`${archivo}: falta la lista "ejercicios" (o esta vacia)`);
    return { tema, ejercicios: [], problemas };
  }

  const ejercicios: EjercicioYamlParseado[] = [];
  lista.forEach((crudo, i) => {
    const item = nodo.items[i] as { range?: [number, number, number] } | undefined;
    const inicio = item?.range?.[0] ?? 0;
    const linea = lc.linePos(inicio).line;
    const obj = (crudo ?? {}) as Record<string, unknown>;
    const id = typeof obj['id'] === 'string' ? obj['id'] : `#${i + 1}`;
    const donde = `${archivo}:${linea} (id ${id})`;
    const tipo = obj['tipo'];
    if (typeof tipo !== 'string' || !(TIPOS_YAML as readonly string[]).includes(tipo)) {
      problemas.push(
        `${donde}: campo "tipo": "${String(tipo)}" no es valido (use ${TIPOS_YAML.join(' | ')})`,
      );
      return;
    }
    const r = EjercicioYamlSchema.safeParse(crudo);
    if (!r.success) {
      for (const issue of r.error.issues) {
        const campo = issue.path.length > 0 ? `campo "${issue.path.join('.')}"` : 'ejercicio';
        problemas.push(`${donde}: ${campo}: ${issue.message}`);
      }
      return;
    }
    const semanticos = chequeosSemanticos(r.data);
    if (semanticos.length > 0) {
      for (const s of semanticos) problemas.push(`${donde}: ${s}`);
      return;
    }
    ejercicios.push({ ejercicio: r.data, linea });
  });

  return { tema, ejercicios, problemas };
}
