import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { Comprension, Oral, Reescribir } from '../../domain/types';
import { evaluacionDe, esInteractivo } from './EjercicioInteractivo';
import { montarEjercicio } from './testing';

const reescribir: Reescribir = {
  tipo: 'reescribir',
  id: 'r1',
  oracion: '"Where do you live?" she asked me.',
  palabraClave: 'ASKED',
  comienzo: 'She asked me',
  respuestasModelo: ['She asked me where I lived.'],
};

const comprension: Comprension = {
  tipo: 'comprension',
  id: 'k1',
  fuente: 'Chapter 2 - Central Park West',
  pregunta: 'Why does Mrs Whittaker call Nat?',
  respuestaModelo: 'Because she wants him to find her son.',
  fragmento: 'The phone rang.',
};

const oral: Oral = {
  tipo: 'oral',
  id: 'o1',
  pregunta: 'Do you think families are closer today?',
  puntosClave: ['compare past and present', 'use used to'],
  respuestaModelo: 'I think families used to spend more time together.',
};

describe('ejercicios de autoevaluacion', () => {
  it('reescribir muestra el modelo y si coincide', async () => {
    const { alResolver } = montarEjercicio(reescribir);
    expect(screen.getByText('ASKED')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('She asked me …'), 'where I lived');
    await userEvent.click(screen.getByRole('button', { name: 'Ver respuesta modelo' }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'autoevaluacion' });
    expect(screen.getByRole('status')).toHaveTextContent('She asked me where I lived.');
    expect(screen.getByText('Tu respuesta coincide con una respuesta modelo.')).toBeInTheDocument();
  });

  it('reescribir avisa cuando no coincide literalmente', async () => {
    montarEjercicio(reescribir);
    await userEvent.type(screen.getByLabelText('She asked me …'), 'where did I live');
    await userEvent.click(screen.getByRole('button', { name: 'Ver respuesta modelo' }));
    expect(screen.getByText(/no coincide literalmente/)).toBeInTheDocument();
  });

  it('comprension muestra fuente, fragmento y modelo', async () => {
    const { alResolver } = montarEjercicio(comprension);
    expect(screen.getByText('Chapter 2 - Central Park West')).toBeInTheDocument();
    expect(screen.getByText('The phone rang.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver respuesta modelo' }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'autoevaluacion' });
    expect(screen.getByRole('status')).toHaveTextContent('find her son');
  });

  it('oral pliega los puntos clave y muestra el modelo', async () => {
    const { alResolver } = montarEjercicio(oral);
    const verPuntos = screen.getByRole('button', { name: 'Ver puntos clave' });
    expect(verPuntos).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('use used to')).not.toBeVisible();
    await userEvent.click(verPuntos);
    expect(screen.getByText('use used to')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Ocultar puntos clave' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver respuesta modelo' }));
    expect(alResolver).toHaveBeenCalledWith({ modo: 'autoevaluacion' });
    expect(screen.getByRole('status')).toHaveTextContent('used to spend');
  });

  it('oral sin modelo ofrece terminar', async () => {
    const { tipo, id, pregunta, puntosClave } = oral;
    montarEjercicio({ tipo, id, pregunta, puntosClave });
    await userEvent.click(screen.getByRole('button', { name: 'Terminé de responder' }));
    expect(screen.getByRole('status')).toHaveTextContent('Autoevaluación');
  });

  it('el registro clasifica la evaluacion de cada tipo', () => {
    expect(evaluacionDe(reescribir)).toBe('autoevaluacion');
    expect(evaluacionDe(oral)).toBe('autoevaluacion');
    expect(
      evaluacionDe({ tipo: 'definicion', id: 'd', definicion: 'x', respuestas: ['y'] }),
    ).toBe('auto');
    expect(esInteractivo(oral)).toBe(true);
    expect(
      esInteractivo({
        tipo: 'flashcard',
        id: 'f',
        variante: 'teorica',
        enunciado: '',
        respuesta: '',
      }),
    ).toBe(false);
  });
});
