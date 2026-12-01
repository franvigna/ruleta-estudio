import { useId, useState, type FormEvent } from 'react';
import { compararConModelo } from '../../../domain/ejercicios/evaluar';
import type { Reescribir as TipoReescribir } from '../../../domain/types';
import { Boton, Chip } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { Modelo, textoAutoevaluacion } from '../comun/Modelo';
import { ListaRespuestas, TextoDiferencia } from '../comun/Resultado';
import type { PropsEjercicio } from '../tipos';
import propios from './Reescribir.module.css';

/** "Rewrite": se escribe la oracion y se compara con el modelo. Autoevaluacion. */
export function Reescribir({ ejercicio, alResolver }: PropsEjercicio<TipoReescribir>) {
  const id = useId();
  const [valor, setValor] = useState('');
  const [visto, setVisto] = useState(false);

  const ver = (e: FormEvent) => {
    e.preventDefault();
    if (visto) return;
    setVisto(true);
    alResolver({ modo: 'autoevaluacion' });
  };

  const comparacion = visto ? compararConModelo(ejercicio, valor) : null;

  return (
    <form className={estilos.ejercicio} onSubmit={ver}>
      <p className={estilos.consigna}>
        {ejercicio.consigna ??
          'Rewrite the sentence so that it means the same. Use the beginning given.'}
      </p>
      <p className={estilos.enunciado}>{ejercicio.oracion}</p>
      {ejercicio.palabraClave ? (
        <p className={propios.clave}>
          <Chip variante="contorno">{ejercicio.palabraClave}</Chip>
        </p>
      ) : null}
      <label htmlFor={id} className={propios.comienzo}>
        {ejercicio.comienzo} …
      </label>
      <textarea
        id={id}
        className={estilos.campo}
        rows={2}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        readOnly={visto}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      {!visto ? (
        <div className={estilos.acciones}>
          <Boton type="submit">Ver respuesta modelo</Boton>
        </div>
      ) : (
        <Modelo>
          <ListaRespuestas respuestas={ejercicio.respuestasModelo} />
          {valor.trim() !== '' ? (
            comparacion?.nivel === 'exacta' ? (
              <p className={propios.coincide}>Tu respuesta coincide con una respuesta modelo.</p>
            ) : comparacion?.nivel === 'parecida' ? (
              <div className={propios.parecida}>
                <p>Tu respuesta es muy parecida a una respuesta modelo.</p>
                {comparacion.diferencia ? <TextoDiferencia {...comparacion.diferencia} /> : null}
              </div>
            ) : (
              <p className={estilos.secundario}>
                Tu respuesta no coincide literalmente: revisá si es equivalente.
              </p>
            )
          ) : null}
          {ejercicio.nota ? <p className={estilos.secundario}>{ejercicio.nota}</p> : null}
          <p className={estilos.secundario}>{textoAutoevaluacion()}</p>
        </Modelo>
      )}
    </form>
  );
}
