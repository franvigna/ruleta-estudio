import { useId, useState, type FormEvent } from 'react';
import { evaluarDefinicion } from '../../../domain/ejercicios/evaluar';
import type { Definicion as TipoDefinicion } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { ListaRespuestas, Resultado } from '../comun/Resultado';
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
  const [correcto, setCorrecto] = useState<boolean | null>(null);

  const comprobar = (e: FormEvent) => {
    e.preventDefault();
    if (correcto !== null || valor.trim() === '') return;
    const ok = evaluarDefinicion(ejercicio, valor);
    setCorrecto(ok);
    alResolver({ modo: 'auto', marca: ok ? 'si' : 'no' });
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
            correcto === true ? estilos.campoOk : '',
            correcto === false ? estilos.campoMal : '',
          ].join(' ')}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          disabled={correcto !== null}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        {correcto === null ? (
          <Boton type="submit" disabled={valor.trim() === ''}>
            Comprobar
          </Boton>
        ) : null}
      </form>
      {correcto !== null ? (
        <Resultado
          correcto={correcto}
          respuesta={<ListaRespuestas respuestas={ejercicio.respuestas} />}
          marca={marca}
          alMarcarCorrecta={alMarcarCorrecta}
        />
      ) : null}
      {correcto !== null && ejercicio.nota ? (
        <p className={estilos.secundario}>{ejercicio.nota}</p>
      ) : null}
    </div>
  );
}
