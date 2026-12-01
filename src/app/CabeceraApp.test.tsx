import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { crearRachaMemoria } from '../infra/racha-repo';
import { CabeceraApp } from './CabeceraApp';
import { RachaProvider } from './providers/RachaProvider';

function Con({ children }: { children: ReactNode }) {
  return (
    <RachaProvider repositorio={crearRachaMemoria({ demo: { actual: 2, maxima: 5 } })}>
      {children}
    </RachaProvider>
  );
}

describe('CabeceraApp', () => {
  it('muestra volver, progreso y tema en una materia', () => {
    render(
      <MemoryRouter initialEntries={['/materia/demo']}>
        <CabeceraApp />
      </MemoryRouter>,
      { wrapper: Con },
    );

    const volver = screen.getByRole('link', { name: 'Volver a las materias' });
    expect(volver).toHaveTextContent('');
    expect(volver).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Progreso' })).toHaveAttribute(
      'href',
      '/materia/demo/progreso',
    );
    expect(screen.getByRole('button', { name: 'Activar tema oscuro' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Racha actual: 2 sabidas seguidas' })).toHaveTextContent(
      '2racha',
    );
    expect(screen.getByRole('img', { name: 'Récord: 5 sabidas seguidas' })).toHaveTextContent(
      '5récord',
    );
  });

  it('en el catalogo conserva solamente el selector de tema', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <CabeceraApp />
      </MemoryRouter>,
      { wrapper: Con },
    );

    expect(screen.queryByRole('link', { name: 'Volver a las materias' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Progreso' })).not.toBeInTheDocument();
    expect(screen.queryByRole('img', { name: /Racha|Récord/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Activar tema oscuro' })).toBeInTheDocument();
  });

  it('en progreso muestra el acceso a la ruleta en lugar de progreso', () => {
    render(
      <MemoryRouter initialEntries={['/materia/demo/progreso']}>
        <CabeceraApp />
      </MemoryRouter>,
      { wrapper: Con },
    );

    expect(screen.getByRole('link', { name: 'Ruleta' })).toHaveAttribute('href', '/materia/demo');
    expect(screen.queryByRole('link', { name: 'Progreso' })).not.toBeInTheDocument();
  });
});
