import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { OpcionMultiple } from '../../../domain/types';
import { montarEjercicio } from '../testing';

const ej: OpcionMultiple = {
  tipo: 'opcion-multiple',
  id: 'o1',
  enunciado: 'A: Would you mind if I opened the window? B: ___',
  opciones: ['Not at all, go ahead.', 'Yes, please.', "I'd love to."],
  correcta: 0,
  explicacion: 'Se responde con "Not at all".',
};

describe('OpcionMultiple', () => {
  it('corrige al tocar una opcion correcta y muestra la explicacion', async () => {
    const { alResolver } = montarEjercicio(ej);
    await userEvent.click(screen.getByRole('button', { name: /Not at all/ }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'si' });
    expect(screen.getByRole('status')).toHaveTextContent('¡Correcto!');
    expect(screen.getByText('Se responde con "Not at all".')).toBeInTheDocument();
  });

  it('un solo intento: la segunda eleccion no cuenta', async () => {
    const { alResolver, conMarca, alMarcarCorrecta } = montarEjercicio(ej);
    await userEvent.click(screen.getByRole('button', { name: /Yes, please/ }));
    await userEvent.click(screen.getByRole('button', { name: /Not at all/ }));
    expect(alResolver).toHaveBeenCalledTimes(1);
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'no' });
    expect(screen.getByRole('status')).toHaveTextContent('Not at all, go ahead.');
    conMarca('no');
    await userEvent.click(
      screen.getByRole('button', { name: 'Marcar como correcta de todos modos' }),
    );
    expect(alMarcarCorrecta).toHaveBeenCalled();
  });

  it('las opciones se pueden elegir con teclado', async () => {
    const { alResolver } = montarEjercicio(ej);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'si' });
  });
});
