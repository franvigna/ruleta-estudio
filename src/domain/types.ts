/**
 * Tipos del dominio. Estructuralmente compatibles con los esquemas de
 * src/content/schema.ts (domain/ no puede importar de content/).
 */

export type MateriaId = string;
export type TemaId = string;
export type EjercicioId = string;
export type AreaId = string;

/** Clase de flashcard heredada del modelo original ("tipo" en los .md). */
export type VarianteFlashcard = 'teorica' | 'reflexion' | 'votacion';
export type Marca = 'si' | 'no';

export interface Area {
  readonly id: AreaId;
  readonly nombre: string;
  readonly color: string;
  readonly colorSuave: string;
}

/** Campos comunes a todos los tipos. */
interface BaseEjercicio {
  readonly id: EjercicioId;
  /** Texto corto visible, por ejemplo "Tomada en parciales". */
  readonly etiqueta?: string;
  /** Aclaracion que acompana la respuesta. */
  readonly nota?: string;
  /** Instruccion en ingles, como en el examen ("Put the verbs in the correct tense"). */
  readonly consigna?: string;
}

export interface Flashcard extends BaseEjercicio {
  readonly tipo: 'flashcard';
  readonly variante: VarianteFlashcard;
  /** HTML ya renderizado en el build. Para votaciones incluye las opciones. */
  readonly enunciado: string;
  /** HTML ya renderizado en el build. */
  readonly respuesta: string;
}

/** Los tipos de abajo son texto plano (no HTML). */

export interface Definicion extends BaseEjercicio {
  readonly tipo: 'definicion';
  readonly definicion: string;
  readonly respuestas: readonly string[];
  /** Oracion de ejemplo con "___" en lugar de la palabra. */
  readonly ejemplo?: string;
}

export interface Hueco {
  readonly respuestas: readonly string[];
  /** Pista que se muestra junto al hueco, por ejemplo el verbo base: "(go)". */
  readonly pista?: string;
}

/** Texto con "___" por cada hueco, en el mismo orden que `huecos`. */
export interface Completar extends BaseEjercicio {
  readonly tipo: 'completar';
  readonly texto: string;
  readonly huecos: readonly Hueco[];
}

export interface OpcionMultiple extends BaseEjercicio {
  readonly tipo: 'opcion-multiple';
  readonly enunciado: string;
  readonly opciones: readonly string[];
  /** Indice (desde 0) de la opcion correcta. */
  readonly correcta: number;
  readonly explicacion?: string;
}

export interface Par {
  readonly izquierda: string;
  readonly derecha: string;
}

export interface Unir extends BaseEjercicio {
  readonly tipo: 'unir';
  readonly consigna: string;
  readonly pares: readonly Par[];
  /** Cuantos pares se muestran por vez, elegidos al azar. Por defecto 5. */
  readonly cantidad?: number;
}

export interface Reescribir extends BaseEjercicio {
  readonly tipo: 'reescribir';
  readonly oracion: string;
  readonly palabraClave?: string;
  /** Comienzo dado de la oracion reescrita. */
  readonly comienzo: string;
  readonly respuestasModelo: readonly string[];
}

export interface Comprension extends BaseEjercicio {
  readonly tipo: 'comprension';
  /** Capitulo del libro, por ejemplo "Chapter 2 - Central Park West". */
  readonly fuente: string;
  readonly pregunta: string;
  readonly respuestaModelo: string;
  readonly fragmento?: string;
}

export interface Oral extends BaseEjercicio {
  readonly tipo: 'oral';
  readonly pregunta: string;
  readonly puntosClave: readonly string[];
  readonly respuestaModelo?: string;
}

/** Union discriminada por `tipo`. Cada tipo nuevo se suma aca y en content/schema.ts. */
export type Ejercicio =
  Flashcard | Definicion | Completar | OpcionMultiple | Unir | Reescribir | Comprension | Oral;
export type TipoEjercicio = Ejercicio['tipo'];

export interface Tema {
  readonly id: TemaId;
  readonly nombre: string;
  readonly etiquetaCorta: string;
  readonly area: AreaId;
  /** Lista de vocabulario del desafio ("general" usa todas). */
  readonly vocabulario?: string;
  readonly preguntas: readonly Ejercicio[];
}

export interface ItemEstructura {
  readonly etiqueta: string;
  readonly corta?: string;
  readonly pista?: string;
}

export interface ListaVocabulario {
  readonly tema: string;
  readonly nombre: string;
  readonly palabras: readonly string[];
}

/** Ruletas extra del oral: una estructura y una palabra para usar en la respuesta. */
export interface Desafios {
  readonly estructuras: {
    readonly nombre: string;
    readonly color: string;
    readonly colorSuave: string;
    readonly items: readonly ItemEstructura[];
  };
  readonly vocabulario?: {
    readonly nombre: string;
    readonly color: string;
    readonly colorSuave: string;
    readonly materia: string;
    readonly area: string;
    readonly listas: readonly ListaVocabulario[];
  };
}

export interface Materia {
  readonly id: MateriaId;
  readonly nombre: string;
  readonly descripcion: string;
  readonly ejemplo?: boolean;
  /** Grupo de publicacion (ruta /<grupo>/ del sitio). */
  readonly grupo?: string;
  /** Las areas funcionan como secciones filtrables con chips. */
  readonly filtrosPorSeccion?: boolean;
  readonly desafios?: Desafios;
  readonly areas: readonly Area[];
  readonly temas: readonly Tema[];
}

/** Item liviano del catalogo de materias. */
export interface ItemCatalogo {
  readonly id: MateriaId;
  readonly nombre: string;
  readonly descripcion: string;
  readonly ejemplo?: boolean;
  readonly grupo?: string;
  readonly cantidadTemas: number;
  readonly cantidadPreguntas: number;
}

/**
 * Progreso de una materia. Es un objeto y no un Record suelto para que una
 * estrategia futura (repeticion espaciada) pueda sumar campos sin romper nada.
 */
export interface Progreso {
  readonly marcas: Readonly<Record<EjercicioId, Marca>>;
  /** Cantidad de presentaciones en las que se marco "no". Ausente en progresos v2 antiguos. */
  readonly fallos?: Readonly<Record<EjercicioId, number>>;
}
