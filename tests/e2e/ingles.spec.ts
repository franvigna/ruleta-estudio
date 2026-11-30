import { expect, test, type Page } from '@playwright/test';

/**
 * Flujo de Ingles: elegir la materia, apagar chips, girar, resolver un ejercicio de cada
 * tipo y verificar que filtros y progreso persisten al recargar. La app usa Math.random,
 * asi que cada ejercicio se resuelve segun lo que aparezca en la tarjeta.
 */

const SECCIONES = [
  'Gramática',
  'Vocabulario',
  'Preposiciones',
  'Rewrites',
  'Exchanges',
  'Libro',
  'Orales',
];

const chips = (page: Page) => page.getByRole('group', { name: 'Secciones en la ruleta' });
const chip = (page: Page, nombre: string) =>
  chips(page).getByRole('button', { name: new RegExp(`^${nombre}`) });

/** Deja activa solo una seccion. */
async function soloSeccion(page: Page, nombre: string) {
  await chip(page, nombre).click(); // por si estaba apagada; si estaba prendida se apaga
  if ((await chip(page, nombre).getAttribute('aria-pressed')) !== 'true') {
    await chip(page, nombre).click();
  }
  for (const otra of SECCIONES) {
    if (otra === nombre) continue;
    if ((await chip(page, otra).getAttribute('aria-pressed')) === 'true') {
      await chip(page, otra).click();
    }
  }
  await expect(chip(page, nombre)).toHaveAttribute('aria-disabled', 'true');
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

test('Ingles: filtros, un ejercicio de cada tipo y persistencia', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('link', { name: /Inglés/ }).click();
  await expect(page.getByRole('heading', { name: 'Ruleta de Inglés' })).toBeVisible();

  for (const s of SECCIONES) await expect(chip(page, s)).toHaveAttribute('aria-pressed', 'true');

  const vistos = new Set<Tipo>();
  const esperados: Record<string, Tipo[]> = {
    Gramática: ['completar'],
    Vocabulario: ['definicion', 'unir'],
    Exchanges: ['opcion'],
    Rewrites: ['reescribir'],
    Libro: ['comprension'],
    Orales: ['oral'],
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
  expect([...vistos].sort()).toEqual(
    ['completar', 'comprension', 'definicion', 'opcion', 'oral', 'reescribir', 'unir'].sort(),
  );

  // Queda solo Orales activa. Recargar conserva filtros y progreso.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Ruleta de Inglés' })).toBeVisible();
  await expect(chip(page, 'Orales')).toHaveAttribute('aria-pressed', 'true');
  await expect(chip(page, 'Gramática')).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('link', { name: 'Progreso' }).click();
  await expect(page.getByRole('heading', { name: 'Por sección' })).toBeVisible();
  const sabidas = page.getByText(/sabidas de \d+/);
  await expect(sabidas).toBeVisible();
  const texto = (await page.locator('b', { hasText: /^\d+$/ }).first().textContent()) ?? '0';
  expect(Number(texto)).toBeGreaterThan(0);
});
