import type { ReactNode } from 'react';
import type {
  Conteo,
  EstadisticaSeccion,
  EstadisticaTema,
  TemaAReforzar,
} from '../../domain/estadisticas';
import type { Progreso } from '../../domain/types';
import { BotonReiniciar } from './BotonReiniciar';
import { CatalogoPreguntas } from './CatalogoPreguntas';
import estilos from './PanelProgreso.module.css';
import { Resumen } from './Resumen';
import { ResumenSecciones } from './ResumenSecciones';
import seccionesEstilos from './ResumenSecciones.module.css';
import { TemasAReforzar } from './TemasAReforzar';

export interface PanelProgresoProps {
  resumen: Conteo;
  porTema: readonly EstadisticaTema[];
  progreso: Progreso;
  alReiniciar(): void;
  aviso?: ReactNode;
  /** Materias con secciones: progreso por seccion. */
  porSeccion?: readonly EstadisticaSeccion[];
  /** Temas a reforzar dentro de lo que muestra la ruleta (secciones activas). */
  reforzar?: readonly TemaAReforzar[];
}

export function PanelProgreso({
  resumen,
  porTema,
  progreso,
  alReiniciar,
  aviso,
  porSeccion,
  reforzar,
}: PanelProgresoProps) {
  return (
    <>
      <Resumen resumen={resumen} />
      {porSeccion ? <ResumenSecciones secciones={porSeccion} /> : null}
      {reforzar ? (
        <section className={seccionesEstilos.reforzar} aria-labelledby="titulo-reforzar">
          <h2 id="titulo-reforzar">Temas a reforzar</h2>
          <p>Entre las secciones que tenés activas en la ruleta.</p>
          <TemasAReforzar temas={reforzar} />
        </section>
      ) : null}
      <section className={estilos.panel}>
        <CatalogoPreguntas porTema={porTema} progreso={progreso} />
      </section>
      <div className={estilos.pie}>
        <BotonReiniciar alConfirmar={alReiniciar} />
        {aviso ? <div className={estilos.aviso}>{aviso}</div> : null}
      </div>
    </>
  );
}
