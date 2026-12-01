import type { ReactNode } from 'react';
import type { Marca } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from './comun.module.css';

export interface ResultadoProps {
  correcto: boolean;
  /**
   * Respuesta muy parecida (tipeo o una palabra): no se corrige sola, decide el usuario
   * con "Me la sabia / No me la sabia".
   */
  parecido?: boolean;
  /** Detalle de la diferencia, para "parecido". */
  diferencia?: ReactNode;
  /** Respuesta correcta para mostrar cuando no coincide (o como confirmacion). */
  respuesta?: ReactNode;
  marca: Marca | undefined;
  alMarcarCorrecta(): void;
}

/** Resultado de una autocorreccion. Se anuncia con aria-live. */
export function Resultado({
  correcto,
  parecido = false,
  diferencia,
  respuesta,
  marca,
  alMarcarCorrecta,
}: ResultadoProps) {
  if (!correcto && parecido) {
    return (
      <div className={`${estilos.resultado} ${estilos.parecida}`} role="status" aria-live="polite">
        <p className={estilos.titulo}>Muy parecida</p>
        {diferencia}
        {respuesta !== undefined ? (
          <div>
            <p>Respuesta esperada:</p>
            {respuesta}
          </div>
        ) : null}
        <p className={estilos.secundario}>
          {marca === undefined
            ? 'Revisá la diferencia y marcá abajo si te la sabías.'
            : marca === 'si'
              ? 'La marcaste como sabida.'
              : 'La marcaste como no sabida.'}
        </p>
      </div>
    );
  }
  const corregidaAMano = !correcto && marca === 'si';
  return (
    <div
      className={`${estilos.resultado} ${correcto || corregidaAMano ? estilos.ok : estilos.mal}`}
      role="status"
      aria-live="polite"
    >
      <p className={estilos.titulo}>
        {correcto ? '¡Correcto!' : corregidaAMano ? 'Marcada como correcta' : 'No coincide'}
      </p>
      {!correcto && respuesta !== undefined ? (
        <div>
          <p>Respuesta correcta:</p>
          {respuesta}
        </div>
      ) : null}
      {!correcto && marca !== 'si' ? (
        <div className={estilos.acciones}>
          <Boton tono="si" onClick={alMarcarCorrecta}>
            Marcar como correcta de todos modos
          </Boton>
        </div>
      ) : null}
    </div>
  );
}

/** Lista de respuestas aceptadas, para mostrar en el resultado. */
export function ListaRespuestas({ respuestas }: { respuestas: readonly string[] }) {
  if (respuestas.length === 1) return <p className={estilos.titulo}>{respuestas[0]}</p>;
  return (
    <ul className={estilos.lista}>
      {respuestas.map((r) => (
        <li key={r}>{r}</li>
      ))}
    </ul>
  );
}

/** Explica la unica palabra distinta entre lo escrito y lo esperado. */
export function TextoDiferencia({ tuya, esperada }: { tuya: string; esperada: string }) {
  if (tuya === '') return <p>Te falta "{esperada}".</p>;
  if (esperada === '') return <p>Te sobra "{tuya}".</p>;
  return (
    <p>
      Escribiste "{tuya}" y se esperaba "{esperada}".
    </p>
  );
}
