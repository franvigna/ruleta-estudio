import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { rngSecuencia } from '../../../domain/random';
import type { Unir } from '../../../domain/types';
import { montarEjercicio } from '../testing';

const ej: Unir = {
  tipo: 'unir',
  id: 'u1',
  consigna: 'Match the phrasal verbs with their meanings.',
  pares: [
    { izquierda: 'give up', derecha: 'stop doing something' },
    { izquierda: 'look after', derecha: 'take care of' },
    { izquierda: 'turn down', derecha: 'refuse' },
  ],
};

const tocar = (texto: string) =>
  userEvent.click(screen.getByRole('button', { name: new RegExp(texto) }));

describe('Unir', () => {
  it('todos bien al primer intento cuenta como sabida', async () => {
    const { alResolver } = montarEjercicio(ej, { rng: rngSecuencia([0.2, 0.7]) });
    await tocar('give up');
    await tocar('stop doing');
    await tocar('take care of');
    await tocar('look after');
    expect(alResolver).not.toHaveBeenCalled();
    await tocar('turn down');
    await tocar('refuse');
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'si' });
    expect(screen.getByRole('status')).toHaveTextContent('¡Correcto!');
  });

  it('un error hace que cuente como no sabida aunque se termine', async () => {
    const { alResolver } = montarEjercicio(ej);
    await tocar('give up');
    await tocar('refuse');
    expect(screen.getByText(/Errores: 1/)).toBeInTheDocument();
    await tocar('give up');
    await tocar('stop doing');
    await tocar('look after');
    await tocar('take care of');
    await tocar('turn down');
    await tocar('refuse');
    expect(alResolver).toHaveBeenCalledWith({ modo: 'auto', marca: 'no' });
    expect(screen.getByRole('status')).toHaveTextContent('No coincide');
  });

  it('tocar dos veces el mismo elemento lo deselecciona', async () => {
    montarEjercicio(ej);
    const boton = screen.getByRole('button', { name: /give up/ });
    await userEvent.click(boton);
    expect(boton).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(boton);
    expect(boton).toHaveAttribute('aria-pressed', 'false');
  });

  it('muestra solo la cantidad pedida de pares', () => {
    montarEjercicio({ ...ej, cantidad: 2 });
    expect(screen.getAllByRole('button')).toHaveLength(4);
  });
});
