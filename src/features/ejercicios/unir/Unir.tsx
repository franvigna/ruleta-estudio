import { useState } from 'react';
import { esParCorrecto, prepararUnir, resultadoUnir } from '../../../domain/ejercicios/evaluar';
import type { Unir as TipoUnir } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { Resultado } from '../comun/Resultado';
import type { PropsEjercicio } from '../tipos';
import propios from './Unir.module.css';

type Lado = 'izquierda' | 'derecha';

/**
 * Unir dos columnas tocando un elemento de cada una (no depende de arrastrar).
 * Cuenta como sabida solo si todos los pares salen bien al primer intento.
 */
export function Unir({
  ejercicio,
  rng,
  marca,
  alResolver,
  alMarcarCorrecta,
}: PropsEjercicio<TipoUnir>) {
  const [tablero] = useState(() => prepararUnir(ejercicio, rng));
  const [unidos, setUnidos] = useState<ReadonlyMap<string, string>>(new Map());
  const [seleccion, setSeleccion] = useState<{ lado: Lado; valor: string } | null>(null);
  const [errores, setErrores] = useState(0);
  const [aviso, setAviso] = useState('');
  const terminado = unidos.size === tablero.pares.length;
  const derechasUnidas = new Set(unidos.values());

  const intentar = (izquierda: string, derecha: string) => {
    setSeleccion(null);
    if (esParCorrecto(tablero, izquierda, derecha)) {
      const siguiente = new Map(unidos).set(izquierda, derecha);
      setUnidos(siguiente);
      setAviso(`Bien: ${izquierda} con ${derecha}.`);
      if (siguiente.size === tablero.pares.length) {
        alResolver({ modo: 'auto', marca: resultadoUnir(errores) });
      }
    } else {
      setErrores((n) => n + 1);
      setAviso(`${izquierda} no va con ${derecha}. Probá de nuevo.`);
    }
  };

  const tocar = (lado: Lado, valor: string) => {
    if (terminado) return;
    if (seleccion === null || seleccion.lado === lado) {
      setSeleccion(seleccion?.lado === lado && seleccion.valor === valor ? null : { lado, valor });
      return;
    }
    if (lado === 'derecha') intentar(seleccion.valor, valor);
    else intentar(valor, seleccion.valor);
  };

  const numeroDe = (izquierda: string) => {
    const i = tablero.izquierda.indexOf(izquierda);
    return i + 1;
  };
  const izquierdaDe = (derecha: string) =>
    [...unidos.entries()].find(([, d]) => d === derecha)?.[0];

  const columna = (lado: Lado, valores: readonly string[]) => (
    <div
      className={propios.columna}
      role="group"
      aria-label={lado === 'izquierda' ? 'Columna A' : 'Columna B'}
    >
      {valores.map((v) => {
        const unidoCon = lado === 'izquierda' ? unidos.get(v) : izquierdaDe(v);
        const unido = unidoCon !== undefined;
        const elegido = seleccion?.lado === lado && seleccion.valor === v;
        const n = lado === 'izquierda' ? numeroDe(v) : unidoCon ? numeroDe(unidoCon) : null;
        return (
          <Boton
            key={v}
            className={[
              propios.item,
              unido ? propios.unido : '',
              elegido ? propios.elegido : '',
            ].join(' ')}
            aria-pressed={elegido}
            aria-disabled={unido || terminado || undefined}
            onClick={() => {
              if (!unido) tocar(lado, v);
            }}
          >
            {n !== null && (lado === 'izquierda' || unido) ? (
              <span className={propios.numero}>{n}</span>
            ) : null}
            {v}
          </Boton>
        );
      })}
    </div>
  );

  return (
    <div className={estilos.ejercicio}>
      <p className={estilos.enunciado}>{ejercicio.consigna}</p>
      <p className={estilos.consigna}>Tocá un elemento de cada columna para unirlos.</p>
      <div className={propios.tablero}>
        {columna('izquierda', tablero.izquierda)}
        {columna(
          'derecha',
          tablero.derecha
            .filter((d) => !derechasUnidas.has(d))
            .concat(tablero.derecha.filter((d) => derechasUnidas.has(d))),
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {aviso}
      </p>
      {!terminado && errores > 0 ? (
        <p className={estilos.secundario}>
          Errores: {errores}. Ya cuenta como no sabida, pero podés terminar de unir.
        </p>
      ) : null}
      {terminado ? (
        <Resultado
          correcto={errores === 0}
          respuesta={
            <p>
              Todos los pares quedaron unidos, con {errores} error{errores === 1 ? '' : 'es'}.
            </p>
          }
          marca={marca}
          alMarcarCorrecta={alMarcarCorrecta}
        />
      ) : null}
      {terminado && ejercicio.nota ? <p className={estilos.secundario}>{ejercicio.nota}</p> : null}
    </div>
  );
}
