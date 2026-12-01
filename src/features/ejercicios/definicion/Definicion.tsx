import { useId, useState, type FormEvent } from 'react';
import type { Comparacion } from '../../../domain/ejercicios/comparar';
import { compararDefinicion } from '../../../domain/ejercicios/evaluar';
import type { Definicion as TipoDefinicion } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { ListaRespuestas, Resultado, TextoDiferencia } from '../comun/Resultado';
import type { PropsEjercicio } from '../tipos';

/** "Write the word": definicion o pista, el usuario escribe la palabra. */
export function Definicion({
  ejercicio,
  marca,
  alResolver,
  alMarcarCorrecta,
}: PropsEjercicio<TipoDefinicion>) {
  const id = useId();
  const [valor, setValor] = useState('');
  const [comparacion, setComparacion] = useState<Comparacion | null>(null);
  const nivel = comparacion?.nivel;

  const comprobar = (e: FormEvent) => {
    e.preventDefault();
    if (comparacion !== null || valor.trim() === '') return;
    const r = compararDefinicion(ejercicio, valor);
    setComparacion(r);
    alResolver(
      r.nivel === 'parecida'
        ? { modo: 'autoevaluacion' }
        : { modo: 'auto', marca: r.nivel === 'exacta' ? 'si' : 'no' },
    );
  };

  return (
    <div className={estilos.ejercicio}>
      <p className={estilos.consigna}>Write the word.</p>
      <p className={estilos.enunciado}>{ejercicio.definicion}</p>
      {ejercicio.ejemplo ? <p className={estilos.secundario}>{ejercicio.ejemplo}</p> : null}
      <form className={estilos.formulario} onSubmit={comprobar}>
        <label htmlFor={id} className="sr-only">
          Tu respuesta
        </label>
        <input
          id={id}
          className={[
            estilos.campo,
            nivel === 'exacta' ? estilos.campoOk : '',
            nivel === 'parecida' ? estilos.campoParecido : '',
            nivel === 'distinta' ? estilos.campoMal : '',
          ].join(' ')}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          disabled={comparacion !== null}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        {comparacion === null ? (
          <Boton type="submit" disabled={valor.trim() === ''}>
            Comprobar
          </Boton>
        ) : null}
      </form>
      {comparacion !== null ? (
        <Resultado
          correcto={comparacion.nivel === 'exacta'}
          parecido={comparacion.nivel === 'parecida'}
          diferencia={
            comparacion.diferencia ? <TextoDiferencia {...comparacion.diferencia} /> : undefined
          }
          respuesta={<ListaRespuestas respuestas={ejercicio.respuestas} />}
          marca={marca}
          alMarcarCorrecta={alMarcarCorrecta}
        />
      ) : null}
      {comparacion !== null && ejercicio.nota ? (
        <p className={estilos.secundario}>{ejercicio.nota}</p>
      ) : null}
    </div>
  );
}
