import { z } from 'zod';

/**
 * Esquemas del contenido. Los comparten los scripts de build (Node) y la carga
 * en el navegador (infra/contenido-repo). Solo depende de zod.
 *
 * Hay dos formas:
 *  - "Fuente": lo que se escribe a mano en content/materias/<id>/materia.json.
 *  - "Generada": lo que produce scripts/build-content.ts en src/content/generated/.
 */

const idKebab = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'debe ser kebab-case: minusculas, numeros y guiones');

const idArea = z.string().regex(/^[A-Za-z0-9_-]+$/, 'solo letras, numeros, guion y guion bajo');

const colorHex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'debe ser un color #RRGGBB');

const textoNoVacio = z.string().min(1, 'no puede estar vacio');

/** Clase de flashcard. En los .md se escribe como "tipo: ..." en el comentario de metadatos. */
export const VARIANTES_FLASHCARD = ['teorica', 'reflexion', 'votacion'] as const;
export const VarianteFlashcardSchema = z.enum(VARIANTES_FLASHCARD);

// ---------------------------------------------------------------- Fuente

/** Ruleta de estructuras del desafio oral (conectores, tiempos verbales, etc.). */
export const DesafioEstructurasSchema = z
  .object({
    nombre: textoNoVacio,
    color: colorHex,
    colorSuave: colorHex,
    items: z
      .array(z
          .object({
            etiqueta: textoNoVacio,
            /** Texto corto para el sector de la ruleta (por defecto, la etiqueta). */
            corta: textoNoVacio.optional(),
            pista: textoNoVacio.optional(),
          })
          .strict())
      .min(2),
  })
  .strict();

const DesafioVocabularioBase = z.object({
  nombre: textoNoVacio,
  color: colorHex,
  colorSuave: colorHex,
  /** Materia y area de donde salen las palabras (respuestas de los ejercicios definicion). */
  materia: idKebab,
  area: idArea,
});

export const DesafiosFuenteSchema = z
  .object({
    estructuras: DesafioEstructurasSchema,
    vocabulario: DesafioVocabularioBase.strict().optional(),
  })
  .strict();

export const ListaVocabularioSchema = z
  .object({ tema: idKebab, nombre: textoNoVacio, palabras: z.array(textoNoVacio).min(1) })
  .strict();

export const DesafiosSchema = z
  .object({
    estructuras: DesafioEstructurasSchema,
    vocabulario: DesafioVocabularioBase.extend({
      listas: z.array(ListaVocabularioSchema).min(1),
    })
      .strict()
      .optional(),
  })
  .strict();

export const AreaSchema = z
  .object({
    id: idArea,
    nombre: textoNoVacio,
    color: colorHex,
    colorSuave: colorHex,
  })
  .strict();

export const TemaFuenteSchema = z
  .object({
    id: idKebab,
    nombre: textoNoVacio,
    etiquetaCorta: textoNoVacio,
    area: idArea,
    /** Nombre del archivo dentro de temas/, por ejemplo "cc-fundamentos.md". */
    // Markdown (flashcards): nombre dentro de temas/. YAML (demas tipos): ruta desde la
    // carpeta de la materia, por ejemplo "gramatica/pasiva.yaml".
    /**
     * Desafio de vocabulario: id de un tema de la materia referenciada en
     * desafios.vocabulario, o "general" para usar todas sus palabras.
     */
    vocabulario: idKebab.optional(),
    archivo: z
      .string()
      .regex(
        /^(?:[^/\\]+\.md|(?:[a-z0-9-]+\/)?[a-z0-9-]+\.yaml)$/,
        'debe ser un .md dentro de temas/ o un .yaml como "seccion/tema.yaml"',
      ),
  })
  .strict();

export const MateriaFuenteSchema = z
  .object({
    id: idKebab,
    nombre: textoNoVacio,
    descripcion: textoNoVacio,
    /** Marca la materia como ejemplo en el catalogo. */
    ejemplo: z.boolean().optional(),
    /**
     * Grupo de la materia (por ejemplo "unlam" o "cambridge"). El sitio publica cada grupo en
     * su propia ruta (/unlam/, /cambridge/) y cada una muestra solo sus materias.
     */
    grupo: idKebab.optional(),
    /** Muestra chips para filtrar la ruleta por seccion (las areas son las secciones). */
    filtrosPorSeccion: z.boolean().optional(),
    /** Ruletas extra que acompanan a las preguntas orales y de comprension. */
    desafios: DesafiosFuenteSchema.optional(),
    areas: z.array(AreaSchema).min(1),
    /** En el orden en que aparecen en la ruleta. */
    temas: z.array(TemaFuenteSchema).min(1),
  })
  .strict();

// ------------------------------------------------------------- Generada

const idEjercicio = z.string().regex(/^[^\s|]+$/, 'sin espacios ni "|"');

export const FlashcardSchema = z
  .object({
    tipo: z.literal('flashcard'),
    id: idEjercicio,
    variante: VarianteFlashcardSchema,
    /** HTML ya renderizado en el build. Para votaciones incluye la lista de opciones. */
    enunciado: textoNoVacio,
    /** HTML ya renderizado en el build. */
    respuesta: textoNoVacio,
    /** Texto plano, por ejemplo "Tomada en parciales". */
    etiqueta: textoNoVacio.optional(),
    /** Texto plano: aviso de "respuesta armada con la teoria". */
    nota: textoNoVacio.optional(),
  })
  .strict();

// Tipos de texto plano (fuente YAML). Comparten etiqueta y nota opcionales.
const comunes = {
  id: idEjercicio,
  etiqueta: textoNoVacio.optional(),
  nota: textoNoVacio.optional(),
  consigna: textoNoVacio.optional(),
};
const respuestasAceptadas = z.array(textoNoVacio).min(1, 'debe tener al menos una respuesta');

export const DefinicionSchema = z
  .object({
    tipo: z.literal('definicion'),
    ...comunes,
    definicion: textoNoVacio,
    respuestas: respuestasAceptadas,
    ejemplo: textoNoVacio.optional(),
  })
  .strict();

export const CompletarSchema = z
  .object({
    tipo: z.literal('completar'),
    ...comunes,
    texto: textoNoVacio,
    huecos: z
      .array(z.object({ respuestas: respuestasAceptadas, pista: textoNoVacio.optional() }).strict())
      .min(1),
  })
  .strict();

export const OpcionMultipleSchema = z
  .object({
    tipo: z.literal('opcion-multiple'),
    ...comunes,
    enunciado: textoNoVacio,
    opciones: z.array(textoNoVacio).min(2, 'debe tener al menos 2 opciones'),
    correcta: z.number().int().nonnegative(),
    explicacion: textoNoVacio.optional(),
  })
  .strict();

export const UnirSchema = z
  .object({
    tipo: z.literal('unir'),
    ...comunes,
    consigna: textoNoVacio,
    pares: z
      .array(z.object({ izquierda: textoNoVacio, derecha: textoNoVacio }).strict())
      .min(2, 'debe tener al menos 2 pares'),
    cantidad: z.number().int().min(2).optional(),
  })
  .strict();

export const ReescribirSchema = z
  .object({
    tipo: z.literal('reescribir'),
    ...comunes,
    oracion: textoNoVacio,
    palabraClave: textoNoVacio.optional(),
    comienzo: textoNoVacio,
    respuestasModelo: respuestasAceptadas,
  })
  .strict();

export const ComprensionSchema = z
  .object({
    tipo: z.literal('comprension'),
    ...comunes,
    fuente: textoNoVacio,
    pregunta: textoNoVacio,
    respuestaModelo: textoNoVacio,
    fragmento: textoNoVacio.optional(),
  })
  .strict();

export const OralSchema = z
  .object({
    tipo: z.literal('oral'),
    ...comunes,
    pregunta: textoNoVacio,
    puntosClave: z.array(textoNoVacio).min(1),
    respuestaModelo: textoNoVacio.optional(),
  })
  .strict();

/** Union discriminada por `tipo`. Cada tipo nuevo agrega su esquema aca. */
export const EjercicioSchema = z.discriminatedUnion('tipo', [
  FlashcardSchema,
  DefinicionSchema,
  CompletarSchema,
  OpcionMultipleSchema,
  UnirSchema,
  ReescribirSchema,
  ComprensionSchema,
  OralSchema,
]);

/** Tipos que se escriben en YAML (todos menos la flashcard, que vive en Markdown). */
export const TIPOS_YAML = [
  'definicion',
  'completar',
  'opcion-multiple',
  'unir',
  'reescribir',
  'comprension',
  'oral',
] as const;

/** Esquema de un ejercicio escrito en YAML (sin la flashcard). */
export const EjercicioYamlSchema = z.discriminatedUnion('tipo', [
  DefinicionSchema,
  CompletarSchema,
  OpcionMultipleSchema,
  UnirSchema,
  ReescribirSchema,
  ComprensionSchema,
  OralSchema,
]);

export const TemaSchema = z
  .object({
    id: idKebab,
    nombre: textoNoVacio,
    etiquetaCorta: textoNoVacio,
    area: idArea,
    vocabulario: idKebab.optional(),
    preguntas: z.array(EjercicioSchema).min(1),
  })
  .strict();

export const MateriaSchema = z
  .object({
    id: idKebab,
    nombre: textoNoVacio,
    descripcion: textoNoVacio,
    ejemplo: z.boolean().optional(),
    grupo: idKebab.optional(),
    /** Muestra chips para filtrar la ruleta por seccion (las areas son las secciones). */
    filtrosPorSeccion: z.boolean().optional(),
    desafios: DesafiosSchema.optional(),
    areas: z.array(AreaSchema).min(1),
    temas: z.array(TemaSchema).min(1),
  })
  .strict();

export const CatalogoItemSchema = z
  .object({
    id: idKebab,
    nombre: textoNoVacio,
    descripcion: textoNoVacio,
    ejemplo: z.boolean().optional(),
    grupo: idKebab.optional(),
    cantidadTemas: z.number().int().positive(),
    cantidadPreguntas: z.number().int().positive(),
  })
  .strict();

export const CatalogoSchema = z.array(CatalogoItemSchema);

export type VarianteFlashcardContenido = z.infer<typeof VarianteFlashcardSchema>;
export type AreaContenido = z.infer<typeof AreaSchema>;
export type MateriaFuente = z.infer<typeof MateriaFuenteSchema>;
export type FlashcardContenido = z.infer<typeof FlashcardSchema>;
export type EjercicioContenido = z.infer<typeof EjercicioSchema>;
export type TemaContenido = z.infer<typeof TemaSchema>;
export type MateriaContenido = z.infer<typeof MateriaSchema>;
export type CatalogoItem = z.infer<typeof CatalogoItemSchema>;
export type ListaVocabularioContenido = z.infer<typeof ListaVocabularioSchema>;
