import { useId, useState, type FormEvent } from 'react';
import type { Comprension as TipoComprension } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { Modelo, textoAutoevaluacion } from '../comun/Modelo';
import type { PropsEjercicio } from '../tipos';

/** Pregunta sobre el libro de lectura, con fragmento opcional. Autoevaluacion. */
export function Comprension({ ejercicio, alResolver }: PropsEjercicio<TipoComprension>) {
  const id = useId();
  const [valor, setValor] = useState('');
  const [visto, setVisto] = useState(false);

  const ver = (e: FormEvent) => {
    e.preventDefault();
    if (visto) return;
    setVisto(true);
    alResolver({ modo: 'autoevaluacion' });
  };

  return (
    <form className={estilos.ejercicio} onSubmit={ver}>
      <p className={estilos.consigna}>{ejercicio.fuente}</p>
      {ejercicio.fragmento ? (
        <blockquote className={estilos.fragmento}>{ejercicio.fragmento}</blockquote>
      ) : null}
      <p className={estilos.enunciado}>{ejercicio.pregunta}</p>
      <label htmlFor={id} className={estilos.consigna}>
        Tu respuesta (opcional)
      </label>
      <textarea
        id={id}
        className={estilos.campo}
        rows={3}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        readOnly={visto}
      />
      {!visto ? (
        <div className={estilos.acciones}>
          <Boton type="submit">Ver respuesta modelo</Boton>
        </div>
      ) : (
        <Modelo>
          <p>{ejercicio.respuestaModelo}</p>
          {ejercicio.nota ? <p className={estilos.secundario}>{ejercicio.nota}</p> : null}
          <p className={estilos.secundario}>{textoAutoevaluacion()}</p>
        </Modelo>
      )}
    </form>
  );
}
