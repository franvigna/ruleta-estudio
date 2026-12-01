import { useMemo, useState } from 'react';
import {
  girarRueda,
  nombreListaVocabulario,
  poolVocabulario,
  resultadoRueda,
  ruedaInicial,
  sectoresEstructuras,
  sectoresVocabulario,
  terminarRueda,
  type EstadoRueda,
} from '../../domain/desafio';
import type { Materia, Tema } from '../../domain/types';
import { Ruleta } from '../../features/ruleta';
import { Boton, sonidoSeleccion, sonidoTac } from '../../shared/ui';
import { useDependencias } from '../providers/DependenciasProvider';
import estilos from './PanelDesafio.module.css';

interface PanelDesafioProps {
  materia: Materia;
  tema: Tema;
}

const nada = () => {};

/**
 * Desafio del oral: una ruleta de estructura y, si el tema tiene vocabulario, otra de
 * palabras. Se gira con el boton o tocando cada ruleta. No se califica ni se guarda.
 */
export function PanelDesafio({ materia, tema }: PanelDesafioProps) {
  const { rng, animador, reducido } = useDependencias();
  const pool = useMemo(() => poolVocabulario(materia, tema), [materia, tema]);
  const lista = nombreListaVocabulario(materia, tema);
  const [estructura, setEstructura] = useState<EstadoRueda>(() =>
    ruedaInicial(sectoresEstructuras(materia)),
  );
  const [palabra, setPalabra] = useState<EstadoRueda | null>(() =>
    pool ? ruedaInicial(sectoresVocabulario(pool, rng)) : null,
  );

  const girarEstructura = () => setEstructura((s) => girarRueda(s, reducido, rng));
  const girarPalabra = () => {
    if (!pool) return;
    setPalabra((s) => (s ? girarRueda(s, reducido, rng, sectoresVocabulario(pool, rng)) : s));
  };
  const girarTodo = () => {
    girarEstructura();
    girarPalabra();
  };

  const girando = estructura.giro !== null || palabra?.giro != null;
  const resEstructura = resultadoRueda(estructura);
  const resPalabra = palabra ? resultadoRueda(palabra) : null;
  const sinResultado = resEstructura === null && resPalabra === null;

  return (
    <section className={estilos.panel} aria-labelledby="titulo-desafio">
      <div className={estilos.cabecera}>
        <h3 id="titulo-desafio" className={estilos.titulo}>
          Desafío
        </h3>
        <Boton onClick={girarTodo} disabled={girando}>
          {sinResultado ? 'Girar desafío' : 'Otro desafío'}
        </Boton>
      </div>
      <p className={estilos.ayuda}>
        Respondé usando la estructura{palabra ? ' y la palabra' : ''} que toque.
      </p>
      <div className={estilos.ruedas}>
        <div className={estilos.rueda}>
          <p className={estilos.nombre}>{materia.desafios?.estructuras.nombre}</p>
          <Ruleta
            compacta
            temas={estructura.sectores}
            disponibles={new Set(estructura.sectores.map((s) => s.id))}
            rot={estructura.rot}
            giro={estructura.giro}
            ganador={estructura.ganador}
            animador={animador}
            alGirar={girarEstructura}
            alTic={sonidoTac}
            alTerminar={() => {
              sonidoSeleccion();
              setEstructura(terminarRueda);
            }}
            etiquetaAria={`Ruleta de ${materia.desafios?.estructuras.nombre ?? 'estructuras'}`}
            etiquetaBoton="Girar la ruleta de estructura"
          />
        </div>
        {palabra ? (
          <div className={estilos.rueda}>
            <p className={estilos.nombre}>
              {materia.desafios?.vocabulario?.nombre}
              {lista ? <span className={estilos.lista}> ({lista})</span> : null}
            </p>
            <Ruleta
              compacta
              temas={palabra.sectores}
              disponibles={new Set(palabra.sectores.map((s) => s.id))}
              rot={palabra.rot}
              giro={palabra.giro}
              ganador={palabra.ganador}
              animador={animador}
              alGirar={girarPalabra}
              alTic={nada}
              alTerminar={() => setPalabra((s) => (s ? terminarRueda(s) : s))}
              etiquetaAria="Ruleta de palabras del vocabulario"
              etiquetaBoton="Girar la ruleta de palabras"
            />
          </div>
        ) : null}
      </div>
      <div className={estilos.resultado} aria-live="polite">
        {resEstructura && !estructura.giro ? (
          <p data-testid="desafio-estructura">
            Usá: <strong>{resEstructura.texto}</strong>
            {resEstructura.pista ? (
              <span className={estilos.pista}> ({resEstructura.pista})</span>
            ) : null}
          </p>
        ) : null}
        {resPalabra && !palabra?.giro ? (
          <p data-testid="desafio-palabra">
            Incluí la palabra: <strong>{resPalabra.texto}</strong>
          </p>
        ) : null}
      </div>
    </section>
  );
}
