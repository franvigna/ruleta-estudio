import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Materia } from '../domain/types';
import { crearFiltrosMemoria } from '../infra/filtros-repo';
import { renderizarApp } from './testing/renderizar-app';

const IDIOMA: Materia = {
  id: 'idioma',
  nombre: 'Idioma',
  descripcion: 'Materia con secciones',
  filtrosPorSeccion: true,
  areas: [
    { id: 'gramatica', nombre: 'Gramática', color: '#4a8fe0', colorSuave: '#a9cbf2' },
    { id: 'libro', nombre: 'Libro', color: '#c9a227', colorSuave: '#e6d38a' },
  ],
  temas: [
    {
      id: 'gr-pasiva',
      nombre: 'Passive',
      etiquetaCorta: 'Passive',
      area: 'gramatica',
      preguntas: [
        { tipo: 'definicion', id: 'gr-1', definicion: 'past of go', respuestas: ['went'] },
      ],
    },
    {
      id: 'libro-1',
      nombre: 'Chapter 1',
      etiquetaCorta: 'Ch 1',
      area: 'libro',
      preguntas: [
        {
          tipo: 'comprension',
          id: 'li-1',
          fuente: 'Chapter 1',
          pregunta: 'Who is Nat?',
          respuestaModelo: 'A private investigator.',
        },
      ],
    },
  ],
};

const chip = (nombre: string) =>
  within(screen.getByRole('group', { name: 'Qué estudiar' })).getByRole('button', {
    name: new RegExp(`^${nombre}`),
  });

describe('filtros por seccion', () => {
  it('arranca en "Todo", elegir una categoria deja solo sus temas y se persiste', async () => {
    const filtrosRepo = crearFiltrosMemoria();
    const { user } = renderizarApp({
      ruta: '/materia/idioma',
      materias: { idioma: IDIOMA },
      filtrosRepo,
    });

    expect(await screen.findByRole('heading', { name: 'Ruleta de Idioma' })).toBeInTheDocument();
    expect(chip('Todo')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Libro')).toHaveAttribute('aria-pressed', 'false');

    await user.click(chip('Libro'));
    expect(chip('Libro')).toHaveAttribute('aria-pressed', 'true');
    expect(chip('Todo')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByLabelText(/Ruleta con los 1 temas/)).toBeInTheDocument();
    await waitFor(() => expect(filtrosRepo.cargar('idioma')).toEqual(['libro']));

    await user.click(chip('Todo'));
    await waitFor(() => expect(filtrosRepo.cargar('idioma')).toEqual(['gramatica', 'libro']));
  });

  it('con una sola seccion la ruleta y las tarjetas salen de ella', async () => {
    const filtrosRepo = crearFiltrosMemoria({ idioma: ['libro'] });
    const { user, animador } = renderizarApp({
      ruta: '/materia/idioma',
      materias: { idioma: IDIOMA },
      filtrosRepo,
      rng: [0.9, 0.5, 0, 0],
    });
    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    expect(
      await screen.findByRole('dialog', { name: 'Pregunta de Chapter 1' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Who is Nat?')).toBeInTheDocument();
  });

  it('ignora filtros guardados de secciones que ya no existen', async () => {
    const filtrosRepo = crearFiltrosMemoria({ idioma: ['vieja'] });
    renderizarApp({ ruta: '/materia/idioma', materias: { idioma: IDIOMA }, filtrosRepo });
    await screen.findByRole('heading', { name: 'Ruleta de Idioma' });
    expect(chip('Todo')).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(filtrosRepo.cargar('idioma')).toEqual(['gramatica', 'libro']));
  });

  it('un ejercicio autocorregido guarda la marca sin cerrar la tarjeta', async () => {
    const filtrosRepo = crearFiltrosMemoria({ idioma: ['gramatica'] });
    const { user, animador, repositorio } = renderizarApp({
      ruta: '/materia/idioma',
      materias: { idioma: IDIOMA },
      filtrosRepo,
    });
    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    await screen.findByRole('dialog', { name: 'Pregunta de Passive' });
    // Escribir "s" o "n" en el campo no dispara los atajos.
    await user.type(screen.getByLabelText('Tu respuesta'), 'goes');
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    await waitFor(async () => {
      expect((await repositorio.cargar('idioma')).marcas).toEqual({ 'gr-1': 'no' });
    });
    expect(screen.queryByRole('button', { name: 'Me la sabía' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Marcar como correcta de todos modos' }));
    await waitFor(async () => {
      expect((await repositorio.cargar('idioma')).marcas).toEqual({ 'gr-1': 'si' });
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('una respuesta muy parecida no se corrige sola: decide el usuario', async () => {
    const filtrosRepo = crearFiltrosMemoria({ idioma: ['gramatica'] });
    const { user, animador, repositorio } = renderizarApp({
      ruta: '/materia/idioma',
      materias: { idioma: IDIOMA },
      filtrosRepo,
    });
    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    await screen.findByRole('dialog', { name: 'Pregunta de Passive' });
    await user.type(screen.getByLabelText('Tu respuesta'), 'wennt');
    await user.click(screen.getByRole('button', { name: 'Comprobar' }));
    expect(screen.getByRole('status')).toHaveTextContent('Muy parecida');
    expect(screen.getByRole('status')).toHaveTextContent(
      'Escribiste "wennt" y se esperaba "went".',
    );
    expect((await repositorio.cargar('idioma')).marcas).toEqual({});
    await user.click(screen.getByRole('button', { name: 'Me la sabía' }));
    await waitFor(async () => {
      expect((await repositorio.cargar('idioma')).marcas).toEqual({ 'gr-1': 'si' });
    });
    expect(screen.getByRole('img', { name: 'Racha actual: 1 sabida seguida' })).toBeInTheDocument();
  });

  it('autoevaluacion: ver el modelo habilita los botones de marca', async () => {
    const filtrosRepo = crearFiltrosMemoria({ idioma: ['libro'] });
    const { user, animador, repositorio } = renderizarApp({
      ruta: '/materia/idioma',
      materias: { idioma: IDIOMA },
      filtrosRepo,
    });
    await user.click(await screen.findByRole('button', { name: 'Girar la ruleta' }));
    animador.avanzar(6000);
    await screen.findByRole('dialog', { name: 'Pregunta de Chapter 1' });
    expect(screen.queryByRole('button', { name: 'Me la sabía' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ver respuesta modelo' }));
    await user.click(screen.getByRole('button', { name: 'Me la sabía' }));
    await waitFor(async () => {
      expect((await repositorio.cargar('idioma')).marcas).toEqual({ 'li-1': 'si' });
    });
  });

  it('las materias sin filtrosPorSeccion no muestran chips', async () => {
    renderizarApp({ ruta: '/materia/demo' });
    await screen.findByRole('heading', { name: 'Ruleta de Demo' });
    expect(screen.queryByRole('group', { name: 'Qué estudiar' })).not.toBeInTheDocument();
  });
});
