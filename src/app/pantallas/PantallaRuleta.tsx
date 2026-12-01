import { useEffect, useMemo, useRef, useState } from 'react';
import { tieneDesafio } from '../../domain/desafio';
import { progresoVacio } from '../../domain/progreso';
import { estadoPantalla } from '../../domain/sesion';
import type { Materia } from '../../domain/types';
import { AyudaAtajos, useAtajosTeclado } from '../../features/atajos';
import {
  EjercicioInteractivo,
  esInteractivo,
  evaluacionDe,
  type ResultadoEjercicio,
} from '../../features/ejercicios';
import { ChipsSecciones } from '../../features/filtros';
import { Leyenda, Ruleta } from '../../features/ruleta';
import { ColumnaTarjeta, type ContenidoColumna } from '../../features/tarjeta';
import {
  activarSonido,
  Boton,
  sonidoSeleccion,
  sonidoTac,
  sonidoTrompetaTriste,
  sonidoVictoria,
} from '../../shared/ui';
import { useDependencias } from '../providers/DependenciasProvider';
import { useFiltros } from '../providers/FiltrosProvider';
import { useProgreso } from '../providers/ProgresoProvider';
import { useSesion } from '../providers/SesionProvider';
import { PanelDesafio } from './PanelDesafio';
import estilos from './PantallaRuleta.module.css';

/** Tiempo que la tarjeta sigue visible despues de marcar, antes de volver a la ruleta. */
const AUTOCIERRE_MS = 2500;

function temasPorSeccion(m: Materia): Record<string, number> {
  const r: Record<string, number> = {};
  for (const t of m.temas) r[t.area] = (r[t.area] ?? 0) + 1;
  return r;
}

function sonarMarca(marca: 'si' | 'no') {
  if (marca === 'si') sonidoVictoria();
  else sonidoTrompetaTriste();
}

export function PantallaRuleta() {
  const { materia, estado, girar, terminarGiro, otra, anterior, voltear, revelar, marcar } =
    useSesion();
  const { animador, estrategia, rng } = useDependencias();
  const filtros = useFiltros();
  const { progreso } = useProgreso(materia.id);
  const refColumna = useRef<HTMLElement>(null);
  const refRuleta = useRef<HTMLElement>(null);
  const [tarjetaVisible, setTarjetaVisible] = useState(false);
  // Presentacion (historial) en la que un autocorregido dio "muy parecida": decide el usuario.
  const [decidirEn, setDecidirEn] = useState<unknown>(null);

  const enfocarRuleta = () => {
    requestAnimationFrame(() => {
      refRuleta.current?.querySelector<HTMLElement>('[role="button"]')?.focus();
    });
  };

  const refAutocierre = useRef<number | undefined>(undefined);
  const cancelarAutocierre = () => {
    window.clearTimeout(refAutocierre.current);
    refAutocierre.current = undefined;
  };
  useEffect(() => cancelarAutocierre, []);

  const girarConSonido = () => {
    cancelarAutocierre();
    setTarjetaVisible(false);
    activarSonido();
    girar();
    enfocarRuleta();
  };
  const terminarConSonido = () => {
    sonidoSeleccion();
    terminarGiro();
    setTarjetaVisible(true);
  };
  const marcarConSonido = (marca: 'si' | 'no') => {
    if (!mostrarTarjeta || !contenido.marcarVisible) return;
    sonarMarca(marca);
    marcar(marca);
    cancelarAutocierre();
    refAutocierre.current = window.setTimeout(cerrarTarjeta, AUTOCIERRE_MS);
  };
  /**
   * Resultado de un ejercicio interactivo. La autocorreccion guarda la marca pero no
   * cierra sola la tarjeta: hay que poder leer la respuesta correcta.
   */
  const resolverEjercicio = (r: ResultadoEjercicio) => {
    revelar();
    if (r.modo === 'auto') {
      sonarMarca(r.marca);
      marcar(r.marca);
    } else {
      setDecidirEn(estado.historial);
    }
  };
  const marcarCorrecta = () => {
    sonarMarca('si');
    marcar('si');
  };
  const otraConCancelar = () => {
    cancelarAutocierre();
    otra();
  };
  const anteriorConCancelar = () => {
    cancelarAutocierre();
    anterior();
  };

  const contenido = estado.contenido;
  const preguntaId = contenido.tipo === 'tarjeta' ? contenido.preguntaId : null;
  const mostrarTarjeta = tarjetaVisible && contenido.tipo === 'tarjeta' && !estado.giro;
  const puedeReabrir = contenido.tipo === 'tarjeta' && !mostrarTarjeta && !estado.giro;

  useEffect(() => {
    if (mostrarTarjeta) refColumna.current?.focus();
  }, [mostrarTarjeta]);

  useEffect(() => {
    const ruleta = refRuleta.current;
    if (!ruleta) return;
    if (mostrarTarjeta) ruleta.setAttribute('inert', '');
    else ruleta.removeAttribute('inert');
  }, [mostrarTarjeta]);

  function cerrarTarjeta() {
    cancelarAutocierre();
    setTarjetaVisible(false);
    enfocarRuleta();
  }

  const columna = useMemo<ContenidoColumna>(() => {
    if (contenido.tipo !== 'tarjeta') return { tipo: contenido.tipo };
    const tema = materia.temas.find((t) => t.id === contenido.temaId);
    const pregunta = tema?.preguntas.find((q) => q.id === contenido.preguntaId);
    if (!tema || !pregunta) return { tipo: 'vacio' };
    return {
      tipo: 'tarjeta',
      tema: { nombre: tema.nombre, area: tema.area },
      pregunta,
      dada: contenido.dada,
      marcarVisible: contenido.marcarVisible,
      repaso: contenido.repaso && progreso?.marcas[pregunta.id] !== 'si',
      marca: progreso?.marcas[pregunta.id],
    };
  }, [contenido, materia, progreso]);

  const ejercicio = columna.tipo === 'tarjeta' ? columna.pregunta : null;
  const interactivo = ejercicio !== null && esInteractivo(ejercicio) ? ejercicio : null;
  const temaActual =
    contenido.tipo === 'tarjeta' ? materia.temas.find((t) => t.id === contenido.temaId) : undefined;
  const conDesafio =
    interactivo !== null && temaActual !== undefined && tieneDesafio(materia, interactivo);
  const marcarManual =
    interactivo === null ||
    evaluacionDe(interactivo) === 'autoevaluacion' ||
    decidirEn === estado.historial;

  useAtajosTeclado({
    girar: girarConSonido,
    // Solo la flashcard se voltea; en los demas tipos V no hace nada.
    voltear: interactivo === null ? voltear : () => {},
    marcar: (m) => {
      if (marcarManual) marcarConSonido(m);
    },
  });

  const reabrirTarjeta = () => {
    setTarjetaVisible(true);
  };

  const disponibles = useMemo(
    () =>
      new Set(
        estrategia.temasDisponibles({
          materia,
          progreso: progreso ?? progresoVacio,
          anteriorId: preguntaId,
        }),
      ),
    [estrategia, materia, progreso, preguntaId],
  );

  if (!progreso) {
    return (
      <main className={estilos.app}>
        <p role="status">Cargando progreso...</p>
      </main>
    );
  }

  return (
    <main className={estilos.app}>
      <AyudaAtajos />
      <div className={estilos.escenario}>
        <section
          ref={refRuleta}
          className={`${estilos.ruletaVista} ${mostrarTarjeta ? estilos.ruletaOculta : ''}`}
          aria-label="Ruleta"
          aria-hidden={mostrarTarjeta || undefined}
        >
          <h1>Ruleta de {materia.nombre}</h1>
          {filtros.habilitado ? (
            <ChipsSecciones
              secciones={filtros.materiaCompleta.areas}
              activas={filtros.activas}
              temasPorSeccion={temasPorSeccion(filtros.materiaCompleta)}
              todas={filtros.todas}
              alElegir={filtros.elegir}
              alElegirTodas={filtros.elegirTodas}
            />
          ) : null}
          <Ruleta
            temas={materia.temas}
            disponibles={disponibles}
            rot={estado.rot}
            giro={estado.giro}
            ganador={estado.ganador}
            animador={animador}
            alGirar={girarConSonido}
            alTic={sonidoTac}
            alTerminar={terminarConSonido}
            etiquetaAria={`Ruleta con los ${materia.temas.length} temas de la materia`}
          />
          {filtros.habilitado ? null : <Leyenda areas={materia.areas} />}
          {contenido.tipo === 'todo-sabido' ? (
            <p className={estilos.todoSabido}>
              {materia.temas.length < filtros.materiaCompleta.temas.length
                ? 'Te sabés todas las preguntas de las secciones elegidas.'
                : 'Te sabés todas las preguntas de esta materia.'}
            </p>
          ) : null}
          {puedeReabrir ? (
            <Boton className={estilos.verPregunta} onClick={reabrirTarjeta}>
              Ver pregunta
            </Boton>
          ) : null}
        </section>
        {mostrarTarjeta ? (
          <div className={estilos.capaTarjeta}>
            <ColumnaTarjeta
              ref={refColumna}
              contenido={columna}
              cuerpo={
                interactivo === null ? undefined : (
                  <>
                    <EjercicioInteractivo
                      key={`${interactivo.id}-${estado.historial.indice}`}
                      ejercicio={interactivo}
                      rng={rng}
                      marca={columna.tipo === 'tarjeta' ? columna.marca : undefined}
                      alResolver={resolverEjercicio}
                      alMarcarCorrecta={marcarCorrecta}
                    />
                    {conDesafio && temaActual ? (
                      <PanelDesafio
                        key={`desafio-${interactivo.id}-${estado.historial.indice}`}
                        materia={materia}
                        tema={temaActual}
                      />
                    ) : null}
                  </>
                )
              }
              marcarManual={marcarManual}
              ocupado={estadoPantalla(estado) === 'girando'}
              posicion={{
                actual: estado.historial.indice + 1,
                total: estado.historial.items.length,
              }}
              alCerrar={cerrarTarjeta}
              alVoltear={voltear}
              alMarcar={marcarConSonido}
              alAnterior={anteriorConCancelar}
              alOtra={otraConCancelar}
              alGirarDeNuevo={girarConSonido}
            />
          </div>
        ) : null}
      </div>
    </main>
  );
}
