import { useState } from 'react';
import { evaluarOpcion } from '../../../domain/ejercicios/evaluar';
import type { OpcionMultiple as TipoOpcionMultiple } from '../../../domain/types';
import { Boton } from '../../../shared/ui';
import estilos from '../comun/comun.module.css';
import { Resultado } from '../comun/Resultado';
import type { PropsEjercicio } from '../tipos';
import propios from './OpcionMultiple.module.css';

const LETRAS = 'abcdefgh';

/** Elegir una opcion: se corrige al tocarla. Un solo intento. */
export function OpcionMultiple({
  ejercicio,
  marca,
  alResolver,
  alMarcarCorrecta,
}: PropsEjercicio<TipoOpcionMultiple>) {
  const [elegida, setElegida] = useState<number | null>(null);
  const resuelto = elegida !== null;

  const elegir = (i: number) => {
    if (resuelto) return;
    setElegida(i);
    alResolver({ modo: 'auto', marca: evaluarOpcion(ejercicio, i) ? 'si' : 'no' });
  };

  return (
    <div className={estilos.ejercicio}>
      <p className={estilos.consigna}>{ejercicio.consigna ?? 'Choose the correct option.'}</p>
      <p className={`${estilos.enunciado} ${propios.enunciado}`}>{ejercicio.enunciado}</p>
      <div className={propios.opciones} role="group" aria-label="Opciones">
        {ejercicio.opciones.map((o, i) => {
          const esCorrecta = i === ejercicio.correcta;
          const clase = !resuelto
            ? ''
            : esCorrecta
              ? propios.correcta
              : i === elegida
                ? propios.incorrecta
                : propios.apagada;
          return (
            <Boton
              key={i}
              className={`${propios.opcion} ${clase}`}
              aria-pressed={elegida === i}
              aria-disabled={resuelto || undefined}
              onClick={() => elegir(i)}
            >
              <span className={propios.letra}>{LETRAS[i]})</span> {o}
            </Boton>
          );
        })}
      </div>
      {resuelto ? (
        <Resultado
          correcto={elegida === ejercicio.correcta}
          respuesta={<p className={estilos.titulo}>{ejercicio.opciones[ejercicio.correcta]}</p>}
          marca={marca}
          alMarcarCorrecta={alMarcarCorrecta}
        />
      ) : null}
      {resuelto && (ejercicio.explicacion ?? ejercicio.nota) ? (
        <p className={estilos.secundario}>{ejercicio.explicacion ?? ejercicio.nota}</p>
      ) : null}
    </div>
  );
}
