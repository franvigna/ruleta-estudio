import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChipsSecciones } from './ChipsSecciones';

const secciones = [
  { id: 'gramatica', nombre: 'Gramática' },
  { id: 'libro', nombre: 'Libro' },
];

describe('ChipsSecciones', () => {
  it('muestra un chip por seccion con su estado', async () => {
    const alAlternar = vi.fn();
    render(
      <ChipsSecciones
        secciones={secciones}
        activas={['gramatica', 'libro']}
        temasPorSeccion={{ gramatica: 9, libro: 4 }}
        alAlternar={alAlternar}
      />,
    );
    const chip = screen.getByRole('button', { name: /Gramática/ });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip).toHaveTextContent('9');
    await userEvent.click(chip);
    expect(alAlternar).toHaveBeenCalledWith('gramatica');
  });

  it('el ultimo chip activo queda deshabilitado; los apagados se pueden prender', async () => {
    const alAlternar = vi.fn();
    render(<ChipsSecciones secciones={secciones} activas={['libro']} alAlternar={alAlternar} />);
    const libro = screen.getByRole('button', { name: /Libro/ });
    expect(libro).toHaveAttribute('aria-disabled', 'true');
    expect(libro).toHaveAttribute('title', 'Tiene que quedar al menos una sección activa');
    await userEvent.click(libro);
    expect(alAlternar).not.toHaveBeenCalled();
    const gramatica = screen.getByRole('button', { name: /Gramática/ });
    expect(gramatica).toHaveAttribute('aria-pressed', 'false');
    gramatica.focus();
    await userEvent.keyboard('{Enter}');
    expect(alAlternar).toHaveBeenCalledWith('gramatica');
  });
});
