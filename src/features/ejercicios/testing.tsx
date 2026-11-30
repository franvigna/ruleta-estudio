import { render } from '@testing-library/react';
import { vi } from 'vitest';
import type { Rng } from '../../domain/random';
import type { Marca } from '../../domain/types';
import { EjercicioInteractivo } from './EjercicioInteractivo';
import type { EjercicioInteractivo as Interactivo } from './tipos';

/** Monta un ejercicio a traves del registro, como lo hace la app. */
export function montarEjercicio(
  ejercicio: Interactivo,
  opciones: { marca?: Marca; rng?: Rng } = {},
) {
  const alResolver = vi.fn();
  const alMarcarCorrecta = vi.fn();
  const props = (marca: Marca | undefined) => ({
    ejercicio,
    rng: opciones.rng ?? (() => 0),
    marca,
    alResolver,
    alMarcarCorrecta,
  });
  const vista = render(<EjercicioInteractivo {...props(opciones.marca)} />);
  return {
    alResolver,
    alMarcarCorrecta,
    ...vista,
    conMarca: (marca: Marca) => vista.rerender(<EjercicioInteractivo {...props(marca)} />),
  };
}
