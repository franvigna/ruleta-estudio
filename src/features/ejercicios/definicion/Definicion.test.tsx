import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Definicion as TipoDefinicion, Marca } from '../../../domain/types';
import { Definicion } from './Definicion';

const ejercicio: TipoDefinicion = {
  tipo: 'definicion',
  id: 'v-1',
  definicion: 'food cooked in hot oil (f___)',
  respuestas: ['fried'],
  ejemplo: 'I never eat ___ food.',
};

function montar(marca?: Marca) {
  const alResolver = vi.fn();
  const alMarcarCorrecta = vi.fn();
  const vista = render(
    <Definicion
      ejercicio={ejercicio}
      rng={() => 0}
      marca={marca}
      alResolver={alResolver}
      alMarcarCorrecta={alMarcarCorrecta}
    />,
  );
  return { alResolver, alMarcarCorrecta, ...vista };
}

describe('Definicion', () => {
  it('muestra la definicion y el ejemplo, y no deja comprobar vacio', () => {
    montar();
    expect(screen.getByText('food cooked in hot oil (f___)')).toBeInTheDocument();
    expect(screen.getByText('I never eat ___ food.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Comprobar' })).toBeDisabled();
  });

  it('autocorrige como correcta ignorando mayusculas y puntuacion (Enter envia)', async () => {
    const { alResolver } = montar();
    await userEvent.type(screen.getByLabelText('Tu respuesta'), ' FRIED. {Enter}');
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'si' });
    expect(screen.getByRole('status')).toHaveTextContent('¡Correcto!');
    expect(screen.getByLabelText('Tu respuesta')).toBeDisabled();
  });

  it('si no coincide muestra la respuesta y ofrece marcarla como correcta', async () => {
    const { alResolver, alMarcarCorrecta, rerender } = montar();
    await userEvent.type(screen.getByLabelText('Tu respuesta'), 'baked');
    await userEvent.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'no' });
    const estado = screen.getByRole('status');
    expect(estado).toHaveTextContent('No coincide');
    expect(estado).toHaveTextContent('fried');

    // La app guarda la marca "no" y vuelve a renderizar.
    rerender(
      <Definicion
        ejercicio={ejercicio}
        rng={() => 0}
        marca="no"
        alResolver={alResolver}
        alMarcarCorrecta={alMarcarCorrecta}
      />,
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Marcar como correcta de todos modos' }),
    );
    expect(alMarcarCorrecta).toHaveBeenCalledTimes(1);

    rerender(
      <Definicion
        ejercicio={ejercicio}
        rng={() => 0}
        marca="si"
        alResolver={alResolver}
        alMarcarCorrecta={alMarcarCorrecta}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('Marcada como correcta');
    expect(
      screen.queryByRole('button', { name: 'Marcar como correcta de todos modos' }),
    ).not.toBeInTheDocument();
  });

  it('un error de tipeo queda como muy parecida y decide el usuario', async () => {
    const { alResolver, rerender, alMarcarCorrecta } = montar();
    await userEvent.type(screen.getByLabelText('Tu respuesta'), 'fryed');
    await userEvent.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'autoevaluacion' });
    const estado = screen.getByRole('status');
    expect(estado).toHaveTextContent('Muy parecida');
    expect(estado).toHaveTextContent('Escribiste "fryed" y se esperaba "fried".');
    expect(estado).toHaveTextContent('marcá abajo si te la sabías');
    expect(
      screen.queryByRole('button', { name: 'Marcar como correcta de todos modos' }),
    ).not.toBeInTheDocument();
    rerender(
      <Definicion
        ejercicio={ejercicio}
        rng={() => 0}
        marca="si"
        alResolver={alResolver}
        alMarcarCorrecta={alMarcarCorrecta}
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('La marcaste como sabida.');
  });
});
