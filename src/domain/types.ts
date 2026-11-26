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

export interface Flashcard {
  readonly tipo: 'flashcard';
  readonly id: EjercicioId;
  readonly variante: VarianteFlashcard;
  /** HTML ya renderizado en el build. Para votaciones incluye las opciones. */
  readonly enunciado: string;
  /** HTML ya renderizado en el build. */
  readonly respuesta: string;
  readonly etiqueta?: string;
  readonly nota?: string;
}

/** Union discriminada por `tipo`. Cada tipo nuevo se suma aca y en content/schema.ts. */
export type Ejercicio = Flashcard;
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
