import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChipsSecciones } from './ChipsSecciones';

const secciones = [
  { id: 'gramatica', nombre: 'Gramática' },
  { id: 'libro', nombre: 'Libro' },
];

function montar(activas: string[], todas: boolean) {
  const alElegir = vi.fn();
  const alElegirTodas = vi.fn();
  render(
    <ChipsSecciones
      secciones={secciones}
      activas={activas}
      todas={todas}
      temasPorSeccion={{ gramatica: 9, libro: 4 }}
      alElegir={alElegir}
      alElegirTodas={alElegirTodas}
    />,
  );
  return { alElegir, alElegirTodas };
}

describe('ChipsSecciones', () => {
  it('sin filtro marca "Todo" y elegir una categoria la informa', async () => {
    const { alElegir } = montar(['gramatica', 'libro'], true);
    expect(screen.getByRole('group', { name: 'Qué estudiar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todo' })).toHaveAttribute('aria-pressed', 'true');
    const chip = screen.getByRole('button', { name: /Gramática/ });
    expect(chip).toHaveAttribute('aria-pressed', 'false');
    expect(chip).toHaveTextContent('9');
    await userEvent.click(chip);
    expect(alElegir).toHaveBeenCalledWith('gramatica');
  });

  it('con una categoria elegida se puede volver a "Todo" con teclado', async () => {
    const { alElegirTodas } = montar(['libro'], false);
    expect(screen.getByRole('button', { name: /Libro/ })).toHaveAttribute('aria-pressed', 'true');
    const todo = screen.getByRole('button', { name: 'Todo' });
    expect(todo).toHaveAttribute('aria-pressed', 'false');
    todo.focus();
    await userEvent.keyboard('{Enter}');
    expect(alElegirTodas).toHaveBeenCalledTimes(1);
  });
});
