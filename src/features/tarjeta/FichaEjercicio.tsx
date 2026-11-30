import type { CSSProperties, ReactNode } from 'react';
import type { Marca } from '../../domain/types';
import { Chip, Insignia, varArea } from '../../shared/ui';
import estilos from './Tarjeta.module.css';

export interface FichaEjercicioProps {
  tema: { nombre: string; area: string };
  etiqueta?: string | undefined;
  repaso: boolean;
  marca?: Marca | undefined;
  /** Ejercicio interactivo ya armado por el registro de tipos. */
  children: ReactNode;
}

/** Misma ficha que la flashcard pero sin voltear: el ejercicio se resuelve en la cara. */
export function FichaEjercicio({ tema, etiqueta, repaso, marca, children }: FichaEjercicioProps) {
  return (
    <div className={estilos.escena}>
      <div
        className={[
          estilos.cara,
          estilos.ficha,
          marca === 'si' ? estilos.sabida : '',
          marca === 'no' ? estilos.noSabida : '',
        ]
          .filter(Boolean)
          .join(' ')}
        data-marca={marca}
        style={{ '--area': varArea(tema.area) } as CSSProperties}
      >
        <div className={estilos.franja} />
        <div className={estilos.cabeza}>
          <Chip>{tema.nombre}</Chip>
          {etiqueta ? <Insignia>{etiqueta}</Insignia> : null}
          {repaso ? <Insignia tono="repaso">Para repasar</Insignia> : null}
        </div>
        <div className={estilos.cuerpo}>{children}</div>
      </div>
    </div>
  );
}
