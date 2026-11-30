import type { EstadisticaSeccion } from '../../domain/estadisticas';
import { BarraTema } from './BarraTema';
import estilos from './ResumenSecciones.module.css';

/** Progreso agrupado por seccion. Reusa la barra de tema con el color de la seccion. */
export function ResumenSecciones({ secciones }: { secciones: readonly EstadisticaSeccion[] }) {
  return (
    <section className={estilos.secciones} aria-labelledby="titulo-por-seccion">
      <h2 id="titulo-por-seccion">Por sección</h2>
      {secciones.map((s) => (
        <BarraTema
          key={s.area.id}
          estadistica={{
            ...s,
            tema: {
              id: s.area.id,
              nombre: s.area.nombre,
              etiquetaCorta: s.area.id,
              area: s.area.id,
              preguntas: [],
            },
          }}
        />
      ))}
    </section>
  );
}
