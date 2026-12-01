import { expect, test, type Page } from '@playwright/test';

/**
 * Flujo de Ingles: elegir la materia, elegir una categoria, girar, resolver un ejercicio de cada
 * tipo y verificar que filtros y progreso persisten al recargar. La app usa Math.random,
 * asi que cada ejercicio se resuelve segun lo que aparezca en la tarjeta.
 */

const chips = (page: Page) => page.getByRole('group', { name: 'Qué estudiar' });
const chip = (page: Page, nombre: string) =>
  chips(page).getByRole('button', { name: new RegExp(`^${nombre}`) });

/** Elige estudiar solo una categoria. */
async function soloSeccion(page: Page, nombre: string) {
  await chip(page, nombre).click();
  await expect(chip(page, nombre)).toHaveAttribute('aria-pressed', 'true');
  await expect(chip(page, 'Todo')).toHaveAttribute('aria-pressed', 'false');
}

type Tipo = 'completar' | 'definicion' | 'opcion' | 'unir' | 'reescribir' | 'comprension' | 'oral';

async function tipoVisible(page: Page): Promise<Tipo> {
  const d = page.getByRole('dialog');
  if (await d.getByRole('group', { name: 'Columna A' }).count()) return 'unir';
  if (await d.getByRole('group', { name: 'Opciones' }).count()) return 'opcion';
  if (await d.getByRole('button', { name: /puntos clave/ }).count()) return 'oral';
  if (await d.getByText('Write the word.').count()) return 'definicion';
  if (await d.getByRole('button', { name: 'Comprobar' }).count()) return 'completar';
  if (await d.getByText('Tu respuesta (opcional)').count()) return 'comprension';
  return 'reescribir';
}

async function resolver(page: Page, tipo: Tipo) {
  const d = page.getByRole('dialog');
  switch (tipo) {
    case 'completar':
    case 'definicion': {
      const campos = d.getByRole('textbox');
      for (let i = 0; i < (await campos.count()); i++) await campos.nth(i).fill('respuesta');
      await d.getByRole('button', { name: 'Comprobar' }).click();
      await expect(d.getByRole('status')).toContainText(/Correcto|No coincide/);
      if (await d.getByRole('button', { name: 'Marcar como correcta de todos modos' }).count()) {
        await d.getByRole('button', { name: 'Marcar como correcta de todos modos' }).click();
        await expect(d.getByRole('status')).toContainText('Marcada como correcta');
      }
      return;
    }
    case 'opcion':
      await d.getByRole('group', { name: 'Opciones' }).getByRole('button').first().click();
      await expect(d.getByRole('status')).toContainText(/Correcto|No coincide/);
      return;
    case 'unir': {
      const izquierda = d.getByRole('group', { name: 'Columna A' }).getByRole('button');
      const derecha = d.getByRole('group', { name: 'Columna B' }).getByRole('button');
      const n = await izquierda.count();
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const l = izquierda.nth(i);
          if ((await l.getAttribute('aria-disabled')) === 'true') break;
          const r = derecha.nth(j);
          if ((await r.getAttribute('aria-disabled')) === 'true') continue;
          await l.click();
          await r.click();
        }
      }
      await expect(d.getByRole('status')).toContainText(/Correcto|No coincide/);
      return;
    }
    case 'reescribir':
    case 'comprension':
      await d.getByRole('textbox').fill('my answer');
      await d.getByRole('button', { name: 'Ver respuesta modelo' }).click();
      await d.getByRole('button', { name: 'Me la sabía', exact: true }).click();
      return;
    case 'oral':
      await d.getByRole('button', { name: 'Ver puntos clave' }).click();
      await d.getByRole('button', { name: /Ver respuesta modelo|Terminé de responder/ }).click();
      await d.getByRole('button', { name: 'Me la sabía', exact: true }).click();
      return;
  }
}

test('Ingles Escrito: filtros, un ejercicio de cada tipo y persistencia', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/cambridge/');
  await page.getByRole('link', { name: /Inglés: Escrito/ }).click();
  await expect(page.getByRole('heading', { name: 'Ruleta de Inglés: Escrito' })).toBeVisible();
  await expect(chip(page, 'Orales')).toHaveCount(0);
  await expect(chip(page, 'Libro')).toHaveCount(0);

  await expect(chip(page, 'Todo')).toHaveAttribute('aria-pressed', 'true');

  const vistos = new Set<Tipo>();
  const esperados: Record<string, Tipo[]> = {
    'Tiempos verbales': ['completar'],
    Vocabulario: ['definicion'],
    Exchanges: ['opcion'],
    Reescribir: ['reescribir'],
  };

  for (const [seccion, tipos] of Object.entries(esperados)) {
    await soloSeccion(page, seccion);
    await page.getByRole('button', { name: 'Girar la ruleta' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    for (let intento = 0; intento < 40 && !tipos.every((t) => vistos.has(t)); intento++) {
      const tipo = await tipoVisible(page);
      if (!vistos.has(tipo)) {
        await resolver(page, tipo);
        vistos.add(tipo);
      }
      if (tipos.every((t) => vistos.has(t))) break;
      await page.getByRole('button', { name: 'Siguiente pregunta del mismo tema' }).click();
    }
    await page.getByRole('button', { name: 'Cerrar tarjeta y volver a la ruleta' }).click();
  }
  expect([...vistos].sort()).toEqual(['completar', 'definicion', 'opcion', 'reescribir'].sort());

  // Queda solo Reescribir activa. Recargar conserva filtros y progreso.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Ruleta de Inglés: Escrito' })).toBeVisible();
  await expect(chip(page, 'Reescribir')).toHaveAttribute('aria-pressed', 'true');
  await expect(chip(page, 'Tiempos verbales')).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('link', { name: 'Progreso' }).click();
  await expect(page.getByRole('heading', { name: 'Por sección' })).toBeVisible();
  const sabidas = page.getByText(/sabidas de \d+/);
  await expect(sabidas).toBeVisible();
  const texto = (await page.locator('b', { hasText: /^\d+$/ }).first().textContent()) ?? '0';
  expect(Number(texto)).toBeGreaterThan(0);
});

test('Ingles Oral: temas de la guia, desafio de estructura y palabra, progreso movido', async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 360, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // Progreso de antes del split: las marcas del oral vivian en "ingles".
  await page.goto('/cambridge/');
  await page.evaluate(() =>
    localStorage.setItem(
      'ruleta-estudio:progreso:v2',
      JSON.stringify({
        version: 2,
        materias: {
          ingles: { marcas: { 'orales-temas-013': 'si', 'vocabulario-food-001': 'si' } },
        },
      }),
    ),
  );
  await page.goto('about:blank');
  await page.goto('/cambridge/');
  await page.getByRole('link', { name: /Inglés: Oral/ }).click();
  await expect(page.getByRole('heading', { name: 'Ruleta de Inglés: Oral' })).toBeVisible();
  await expect(chip(page, 'Parte 1: temas')).toBeVisible();
  await expect(chip(page, 'Parte 2: libro')).toBeVisible();

  await soloSeccion(page, 'Parte 1: temas');
  await page.getByRole('button', { name: 'Girar la ruleta' }).click();
  const d = page.getByRole('dialog');
  await expect(d).toBeVisible();
  await expect(d.getByRole('heading', { name: 'Desafío' })).toBeVisible();
  await d.getByRole('button', { name: 'Girar desafío' }).click();
  await expect(d.getByTestId('desafio-estructura')).toContainText('Usá:');
  await expect(d.getByTestId('desafio-palabra')).toContainText('Incluí la palabra:');

  // En movil el panel no desborda el ancho de la pantalla.
  const caja = await d.getByRole('heading', { name: 'Desafío' }).locator('..').boundingBox();
  expect(caja).not.toBeNull();
  expect((caja?.x ?? 0) + (caja?.width ?? 0)).toBeLessThanOrEqual(360);
  expect(await page.evaluate('document.documentElement.scrollWidth')).toBeLessThanOrEqual(360);

  await d.getByRole('button', { name: 'Cerrar tarjeta y volver a la ruleta' }).click();
  await page.getByRole('link', { name: 'Progreso' }).click();
  await expect(page.getByText(/sabidas de 97/)).toBeVisible();
  await expect(
    page
      .getByText(/sabidas de 97/)
      .locator('..')
      .getByText('1', { exact: true }),
  ).toBeVisible();
});
