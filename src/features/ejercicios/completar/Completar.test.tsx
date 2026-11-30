import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Completar } from '../../../domain/types';
import { montarEjercicio } from '../testing';

const ej: Completar = {
  tipo: 'completar',
  id: 'c1',
  consigna: 'Put the verbs in the correct form.',
  texto: 'The bridge ___ in 1990, and nothing ___ since then.',
  huecos: [{ respuestas: ['was built'], pista: 'build' }, { respuestas: ['has changed'] }],
};

describe('Completar', () => {
  it('muestra consigna, huecos con pista y no comprueba vacio', () => {
    montarEjercicio(ej);
    expect(screen.getByText('Put the verbs in the correct form.')).toBeInTheDocument();
    expect(screen.getByText('(build)')).toBeInTheDocument();
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Comprobar' })).toBeDisabled();
  });

  it('correcto cuando todos los huecos coinciden', async () => {
    const { alResolver } = montarEjercicio(ej);
    await userEvent.type(screen.getByLabelText('Hueco 1'), 'Was built');
    await userEvent.type(screen.getByLabelText('Hueco 2'), 'has changed{Enter}');
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'si' });
    expect(screen.getByRole('status')).toHaveTextContent('¡Correcto!');
  });

  it('incorrecto si falla un hueco: muestra todas las respuestas', async () => {
    const { alResolver } = montarEjercicio(ej);
    await userEvent.type(screen.getByLabelText('Hueco 1'), 'was built');
    await userEvent.type(screen.getByLabelText('Hueco 2'), 'changed');
    await userEvent.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'no' });
    const estado = screen.getByRole('status');
    expect(estado).toHaveTextContent('No coincide');
    expect(estado).toHaveTextContent('has changed');
    expect(screen.getByLabelText('Hueco 1')).toBeDisabled();
  });

  it('con un solo hueco usa la etiqueta generica', () => {
    montarEjercicio({ ...ej, texto: 'It ___ here.', huecos: [{ respuestas: ['rains'] }] });
    expect(screen.getByLabelText('Tu respuesta')).toBeInTheDocument();
    expect(screen.getByText('Put the verbs in the correct form.')).toBeInTheDocument();
  });
});
