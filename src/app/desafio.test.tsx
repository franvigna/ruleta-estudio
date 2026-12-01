import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Desafios, Materia } from '../domain/types';
import { renderizarApp } from './testing/renderizar-app';

const desafios: Desafios = {
  estructuras: {
    nombre: 'Estructura',
    color: '#b5739d',
    colorSuave: '#ddb6cf',
    items: [
      { etiqueta: 'Although', pista: 'although + idea contraria' },
      { etiqueta: 'Present perfect', corta: 'Pres. perfect', pista: 'have / has + participio' },
    ],
  },
  vocabulario: {
    nombre: 'Palabra',
    color: '#34a874',
    colorSuave: '#9ad8b8',
    materia: 'ingles',
    area: 'vocabulario',
    listas: [{ tema: 'vocabulario-work', nombre: 'Work', palabras: ['apply for', 'get promoted'] }],
  },
};

function oral(vocabulario?: string): Materia {
  return {
    id: 'oral',
    nombre: 'Oral',
    descripcion: 'Oral',
    desafios,
    areas: [{ id: 'orales', nombre: 'Temas', color: '#2fafbd', colorSuave: '#93d8e0' }],
    temas: [
      {
        id: 'orales-work',
        nombre: 'Work',
        etiquetaCorta: 'Work',
        area: 'orales',
        ...(vocabulario !== undefined ? { vocabulario } : {}),
        preguntas: [
          {
            id: 'orales-work-001',
            tipo: 'oral',
            pregunta: 'What job would you like?',
            puntosClave: ['Vocabulario de trabajo'],
          },
        ],
      },
    ],
  };
}

describe('desafio del oral', () => {
  it('la pregunta oral suma ruletas de estructura y palabra', async () => {
    const { user, animador } = renderizarApp({
      ruta: '/materia/oral',
      materias: { oral: oral('vocabulario-work') },
      rng: [0.9, 0.5, 0, 0],
    });

    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    expect(await screen.findByText('What job would you like?')).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: 'Desafío' })).toBeInTheDocument();
    expect(screen.getByText('(Work)')).toBeInTheDocument();
    expect(screen.queryByTestId('desafio-estructura')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Girar desafío' }));
    expect(screen.getByRole('button', { name: 'Girar desafío' })).toBeDisabled();
    animador.avanzar(6000);

    expect(await screen.findByTestId('desafio-estructura')).toHaveTextContent(
      /Usá: (Although \(although \+ idea contraria\)|Present perfect \(have \/ has \+ participio\))/,
    );
    expect(screen.getByTestId('desafio-palabra')).toHaveTextContent(
      /Incluí la palabra: (apply for|get promoted)/,
    );
    expect(screen.getByRole('button', { name: 'Otro desafío' })).toBeEnabled();

    // Cada ruleta se puede volver a girar sola.
    await user.click(screen.getByRole('button', { name: 'Girar la ruleta de estructura' }));
    expect(screen.queryByTestId('desafio-estructura')).not.toBeInTheDocument();
    expect(screen.getByTestId('desafio-palabra')).toBeInTheDocument();
    animador.avanzar(6000);
    expect(await screen.findByTestId('desafio-estructura')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Girar la ruleta de palabras' }));
    expect(screen.queryByTestId('desafio-palabra')).not.toBeInTheDocument();
    animador.avanzar(6000);
    expect(await screen.findByTestId('desafio-palabra')).toBeInTheDocument();
  });

  it('sin vocabulario en el tema hay solo ruleta de estructura', async () => {
    const { user, animador } = renderizarApp({
      ruta: '/materia/oral',
      materias: { oral: oral() },
    });
    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    expect(await screen.findByRole('heading', { name: 'Desafío' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Girar la ruleta de estructura' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Girar la ruleta de palabras' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Respondé usando la estructura que toque.')).toBeInTheDocument();
  });

  it('las materias sin desafios no muestran el panel', async () => {
    const { user, animador } = renderizarApp({ ruta: '/materia/demo' });
    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Desafío' })).not.toBeInTheDocument();
  });
});
