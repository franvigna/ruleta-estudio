import { describe, expect, it } from 'vitest';
import { rachaVacia, registrarMarca, registroDe, sanearRacha } from './racha';

describe('racha', () => {
  it('suma las sabidas seguidas, se corta con una no sabida y guarda el record', () => {
    let reg = registroDe(rachaVacia);
    for (const [p, m] of [
      ['p1', 'si'],
      ['p2', 'si'],
      ['p3', 'si'],
      ['p4', 'no'],
      ['p5', 'si'],
    ] as const) {
      reg = registrarMarca(reg, p, m);
    }
    expect(reg.racha).toEqual({ actual: 1, maxima: 3 });
  });

  it('volver a marcar la misma presentacion reemplaza la marca anterior', () => {
    let reg = registroDe({ actual: 4, maxima: 4 });
    reg = registrarMarca(reg, 'p1', 'no');
    expect(reg.racha).toEqual({ actual: 0, maxima: 4 });
    // "Marcar como correcta de todos modos": la racha se recupera.
    reg = registrarMarca(reg, 'p1', 'si');
    expect(reg.racha).toEqual({ actual: 5, maxima: 5 });
    // Marcar dos veces "si" no suma dos.
    reg = registrarMarca(reg, 'p1', 'si');
    expect(reg.racha).toEqual({ actual: 5, maxima: 5 });
    // Pasar de si a no tambien deshace el record de esa presentacion.
    reg = registrarMarca(reg, 'p1', 'no');
    expect(reg.racha).toEqual({ actual: 0, maxima: 4 });
    reg = registrarMarca(reg, 'p2', 'si');
    expect(reg.racha).toEqual({ actual: 1, maxima: 4 });
  });

  it('sanea valores externos', () => {
    expect(sanearRacha(null)).toEqual(rachaVacia);
    expect(sanearRacha('x')).toEqual(rachaVacia);
    expect(sanearRacha({ actual: 3, maxima: 7 })).toEqual({ actual: 3, maxima: 7 });
    expect(sanearRacha({ actual: 5, maxima: 2 })).toEqual({ actual: 5, maxima: 5 });
    expect(sanearRacha({ actual: -1, maxima: 1.5 })).toEqual(rachaVacia);
  });
});
