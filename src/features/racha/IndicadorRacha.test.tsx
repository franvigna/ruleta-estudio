import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IndicadorRacha } from './IndicadorRacha';

describe('IndicadorRacha', () => {
  it('muestra la racha actual y el record, con descripcion accesible', () => {
    render(<IndicadorRacha racha={{ actual: 3, maxima: 5 }} />);
    const r = screen.getByRole('img', { name: 'Racha: 3 sabidas seguidas. Récord: 5.' });
    expect(r).toHaveTextContent('3máx 5');
    expect(r.className).toMatch(/encendida/);
  });

  it('apagada en cero y en singular con una', () => {
    const { rerender } = render(<IndicadorRacha racha={{ actual: 0, maxima: 2 }} />);
    expect(screen.getByRole('img').className).not.toMatch(/encendida/);
    rerender(<IndicadorRacha racha={{ actual: 1, maxima: 1 }} />);
    expect(
      screen.getByRole('img', { name: 'Racha: 1 sabida seguida. Récord: 1.' }),
    ).toBeInTheDocument();
  });
});
