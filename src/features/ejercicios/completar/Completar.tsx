import { useState, type FormEvent } from 'react';
import {
  evaluarCompletar,
  tramosDeTexto,
  type EvaluacionCompletar,
} from '../../../domain/ejercicios/evaluar';
import type { Completar as TipoCompletar } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { Resultado } from '../comun/Resultado';
import type { PropsEjercicio } from '../tipos';
import propios from './Completar.module.css';

/** Oracion o parrafo con huecos para escribir. Autocorreccion por hueco. */
export function Completar({
  ejercicio,
  marca,
  alResolver,
  alMarcarCorrecta,
}: PropsEjercicio<TipoCompletar>) {
  const tramos = tramosDeTexto(ejercicio.texto);
  const [valores, setValores] = useState<string[]>(() => ejercicio.huecos.map(() => ''));
  const [evaluacion, setEvaluacion] = useState<EvaluacionCompletar | null>(null);
  const resuelto = evaluacion !== null;
  const vacio = valores.every((v) => v.trim() === '');
  const varios = ejercicio.huecos.length > 1;

  const comprobar = (e: FormEvent) => {
    e.preventDefault();
    if (resuelto || vacio) return;
    const r = evaluarCompletar(ejercicio, valores);
    setEvaluacion(r);
    alResolver(
      r.nivel === 'parecida'
        ? { modo: 'autoevaluacion' }
        : { modo: 'auto', marca: r.correcto ? 'si' : 'no' },
    );
  };

  return (
    <form className={estilos.ejercicio} onSubmit={comprobar}>
      <p className={estilos.consigna}>{ejercicio.consigna ?? 'Complete the sentence.'}</p>
      <p className={`${estilos.enunciado} ${propios.texto}`}>
        {tramos.map((tramo, i) => {
          const hueco = ejercicio.huecos[i];
          return (
            <span key={i}>
              {tramo}
              {hueco ? (
                <span className={propios.hueco}>
                  <input
                    className={[
                      estilos.campo,
                      propios.campo,
                      evaluacion?.niveles[i] === 'exacta' ? estilos.campoOk : '',
                      evaluacion?.niveles[i] === 'parecida' ? estilos.campoParecido : '',
                      evaluacion?.niveles[i] === 'distinta' ? estilos.campoMal : '',
                    ].join(' ')}
                    aria-label={varios ? `Hueco ${i + 1}` : 'Tu respuesta'}
                    value={valores[i] ?? ''}
                    size={Math.max(8, ...hueco.respuestas.map((r) => r.length + 2))}
                    onChange={(e) =>
                      setValores((vs) => vs.map((v, j) => (j === i ? e.target.value : v)))
                    }
                    disabled={resuelto}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                  />
                  {hueco.pista ? <span className={estilos.pista}> ({hueco.pista})</span> : null}
                </span>
              ) : null}
            </span>
          );
        })}
      </p>
      {!resuelto ? (
        <div className={estilos.acciones}>
          <Boton type="submit" disabled={vacio}>
            Comprobar
          </Boton>
        </div>
      ) : (
        <Resultado
          correcto={evaluacion.correcto}
          parecido={evaluacion.nivel === 'parecida'}
          respuesta={
            <ol className={estilos.lista}>
              {ejercicio.huecos.map((h, i) => (
                <li key={i}>
                  {h.respuestas.join(' / ')}
                  {evaluacion.niveles[i] === 'exacta' ? ' ✓' : ''}
                  {evaluacion.niveles[i] === 'parecida' ? ' (muy parecida)' : ''}
                </li>
              ))}
            </ol>
          }
          marca={marca}
          alMarcarCorrecta={alMarcarCorrecta}
        />
      )}
      {resuelto && ejercicio.nota ? <p className={estilos.secundario}>{ejercicio.nota}</p> : null}
    </form>
  );
}
