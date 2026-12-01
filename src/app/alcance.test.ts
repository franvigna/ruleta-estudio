import { describe, expect, it } from 'vitest';
import { alcanceDeRuta, materiaDelHash, urlDeGrupo } from './alcance';

describe('alcanceDeRuta', () => {
  it('reconoce el grupo despues de la base', () => {
    expect(alcanceDeRuta('/ruleta-estudio/cambridge/', '/ruleta-estudio/')).toEqual({
      tipo: 'grupo',
      id: 'cambridge',
    });
    expect(alcanceDeRuta('/ruleta-estudio/unlam/index.html', '/ruleta-estudio/')).toEqual({
      tipo: 'grupo',
      id: 'unlam',
    });
    expect(alcanceDeRuta('/cambridge', '/')).toEqual({ tipo: 'grupo', id: 'cambridge' });
  });

  it('la base sola, index.html o segmentos raros son la raiz', () => {
    expect(alcanceDeRuta('/ruleta-estudio/', '/ruleta-estudio/')).toEqual({ tipo: 'raiz' });
    expect(alcanceDeRuta('/ruleta-estudio/index.html', '/ruleta-estudio/')).toEqual({
      tipo: 'raiz',
    });
    expect(alcanceDeRuta('/', '/')).toEqual({ tipo: 'raiz' });
    expect(alcanceDeRuta('/Algo_Raro/', '/')).toEqual({ tipo: 'raiz' });
    expect(alcanceDeRuta('/otra-base/unlam/', '/ruleta-estudio')).toEqual({
      tipo: 'grupo',
      id: 'otra-base',
    });
  });
});

describe('enlaces viejos', () => {
  it('extrae la materia del hash', () => {
    expect(materiaDelHash('#/materia/ingles')).toBe('ingles');
    expect(materiaDelHash('#/materia/programacion-avanzada/progreso')).toBe(
      'programacion-avanzada',
    );
    expect(materiaDelHash('#/')).toBeNull();
    expect(materiaDelHash('')).toBeNull();
    expect(materiaDelHash('#/materia/%E0%A4%A')).toBeNull();
  });

  it('arma la URL del grupo conservando el hash', () => {
    expect(urlDeGrupo('/ruleta-estudio/', 'cambridge', '#/materia/ingles')).toBe(
      '/ruleta-estudio/cambridge/#/materia/ingles',
    );
    expect(urlDeGrupo('/base', 'unlam', '')).toBe('/base/unlam/');
  });
});
