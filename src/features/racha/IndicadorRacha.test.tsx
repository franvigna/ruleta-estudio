import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IndicadorRacha } from './IndicadorRacha';

describe('IndicadorRacha', () => {
  it('muestra la racha actual y el record por separado, con descripcion accesible', () => {
    render(<IndicadorRacha racha={{ actual: 3, maxima: 5 }} />);
    const actual = screen.getByRole('img', { name: 'Racha actual: 3 sabidas seguidas' });
    expect(actual).toHaveTextContent('3racha');
    expect(actual.className).toMatch(/encendida/);
    const record = screen.getByRole('img', { name: 'Récord: 5 sabidas seguidas' });
    expect(record).toHaveTextContent('5récord');
    expect(record.className).not.toMatch(/recordNuevo/);
  });

  it('apagada en cero, en singular con una y resalta el record cuando se iguala', () => {
    const { rerender } = render(<IndicadorRacha racha={{ actual: 0, maxima: 2 }} />);
    expect(screen.getByRole('img', { name: /^Racha actual/ }).className).not.toMatch(/encendida/);
    rerender(<IndicadorRacha racha={{ actual: 1, maxima: 1 }} />);
    expect(screen.getByRole('img', { name: 'Racha actual: 1 sabida seguida' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Récord: 1 sabida seguida' }).className).toMatch(
      /recordNuevo/,
    );
  });
});
