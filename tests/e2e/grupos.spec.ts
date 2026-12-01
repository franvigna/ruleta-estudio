import { expect, test } from '@playwright/test';

test('la raiz no lista materias y cada grupo muestra solo las suyas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ruleta de Estudio' })).toBeVisible();
  await expect(page.getByText('Esta dirección no tiene ruletas')).toBeVisible();
  await expect(page.getByRole('link', { name: /Inglés|Programación/ })).toHaveCount(0);

  await page.goto('/cambridge/');
  await expect(page.getByRole('link', { name: /Inglés: Escrito/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Inglés: Oral/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Programación Avanzada/ })).toHaveCount(0);

  await page.goto('/unlam/');
  await expect(page.getByRole('link', { name: /Programación Avanzada/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Inglés/ })).toHaveCount(0);
});

test('una materia de otro grupo no se abre', async ({ page }) => {
  await page.goto('/cambridge/#/materia/programacion-avanzada');
  await expect(page.getByRole('heading', { name: 'Materia no encontrada' })).toBeVisible();
});

test('un enlace viejo de la raiz redirige al grupo y conserva el progreso', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() =>
    localStorage.setItem(
      'ruleta-estudio:progreso:v2',
      JSON.stringify({
        version: 2,
        materias: { ingles: { marcas: { 'vocabulario-food-001': 'si' }, fallos: {} } },
      }),
    ),
  );
  // Carga nueva (como abrir el enlace), no solo un cambio de hash.
  await page.goto('about:blank');
  await page.goto('/#/materia/ingles/progreso');
  await expect(page).toHaveURL(/\/cambridge\/#\/materia\/ingles\/progreso$/);
  await expect(page.getByRole('heading', { name: 'Tu progreso' })).toBeVisible();
  await expect(
    page
      .getByText(/sabidas de 785/)
      .locator('..')
      .getByText('1', { exact: true }),
  ).toBeVisible();
});
