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

/** Union discriminada por `tipo`. Cada tipo nuevo se suma aca y en content/schema.ts. */
export type Ejercicio = Flashcard | Definicion;
export type TipoEjercicio = Ejercicio['tipo'];

export interface Tema {
  readonly id: TemaId;
  readonly nombre: string;
  readonly etiquetaCorta: string;
  readonly area: AreaId;
  readonly preguntas: readonly Ejercicio[];
}

export interface Materia {
  readonly id: MateriaId;
  readonly nombre: string;
  readonly descripcion: string;
  readonly ejemplo?: boolean;
  readonly areas: readonly Area[];
  readonly temas: readonly Tema[];
}

/** Item liviano del catalogo de materias. */
export interface ItemCatalogo {
  readonly id: MateriaId;
  readonly nombre: string;
  readonly descripcion: string;
  readonly ejemplo?: boolean;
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
