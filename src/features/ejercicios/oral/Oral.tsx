import { useId, useState } from 'react';
import type { Oral as TipoOral } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { Modelo, textoAutoevaluacion } from '../comun/Modelo';
import type { PropsEjercicio } from '../tipos';

/**
 * Punto de extension para sumar reconocimiento de voz (Web Speech API) mas adelante.
 * No esta implementado: si se pasa, el componente podria transcribir la respuesta.
 */
export interface EntradaVoz {
  escuchar(): Promise<string>;
  detener(): void;
}

export type OralProps = PropsEjercicio<TipoOral> & { entradaVoz?: EntradaVoz };

/** Practica del oral: pregunta, puntos clave plegados y respuesta modelo. Sin temporizador. */
export function Oral({ ejercicio, alResolver }: OralProps) {
  const idPuntos = useId();
  const [puntos, setPuntos] = useState(false);
  const [terminado, setTerminado] = useState(false);

  const terminar = () => {
    if (terminado) return;
    setTerminado(true);
    alResolver({ modo: 'autoevaluacion' });
  };

  return (
    <div className={estilos.ejercicio}>
      <p className={estilos.consigna}>Answer out loud. Try to speak for about a minute.</p>
      <p className={estilos.enunciado}>{ejercicio.pregunta}</p>
      <div className={estilos.acciones}>
        <Boton aria-expanded={puntos} aria-controls={idPuntos} onClick={() => setPuntos((v) => !v)}>
          {puntos ? 'Ocultar puntos clave' : 'Ver puntos clave'}
        </Boton>
        {!terminado ? (
          <Boton onClick={terminar}>
            {ejercicio.respuestaModelo ? 'Ver respuesta modelo' : 'Terminé de responder'}
          </Boton>
        ) : null}
      </div>
      <div id={idPuntos} hidden={!puntos}>
        <ul className={estilos.lista}>
          {ejercicio.puntosClave.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      {terminado ? (
        <Modelo titulo={ejercicio.respuestaModelo ? 'Respuesta modelo' : 'Autoevaluación'}>
          {ejercicio.respuestaModelo ? <p>{ejercicio.respuestaModelo}</p> : null}
          {ejercicio.nota ? <p className={estilos.secundario}>{ejercicio.nota}</p> : null}
          <p className={estilos.secundario}>{textoAutoevaluacion()}</p>
        </Modelo>
      ) : null}
    </div>
  );
}
