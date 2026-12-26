import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

async function signIn(page: Page, user: string) {
  await page.goto(`/?user=${user}`);
  await page.getByRole('button', { name: 'Entrar con una cuenta de prueba' }).click();
  await expect(page.getByRole('heading', { name: 'Mis personajes' })).toBeVisible();
}

async function create(page: Page, name: string) {
  await page.getByLabel('Nombre del personaje').fill(name);
  await page.getByRole('button', { name: 'Crear' }).click();
}

test('a user creates a character and finds it on another device', async ({ page, browser }) => {
  const user = `u${randomUUID()}`;
  await signIn(page, user);
  await expect(page.getByText('Todavía no tienes personajes')).toBeVisible();
  await create(page, 'Ana la Roja');
  await expect(page.getByRole('listitem')).toHaveText('Ana la Roja');

  const second = await browser.newPage();
  await signIn(second, user);
  await expect(second.getByRole('listitem')).toHaveText('Ana la Roja');
  await second.close();
});

test('characters are private to their owner', async ({ page, browser }) => {
  await signIn(page, `u${randomUUID()}`);
  await create(page, 'Secreto');
  await expect(page.getByRole('listitem')).toHaveText('Secreto');

  const other = await browser.newPage();
  await signIn(other, `u${randomUUID()}`);
  await expect(other.getByText('Todavía no tienes personajes')).toBeVisible();
  await expect(other.getByText('Secreto')).toHaveCount(0);
  await other.close();
});

test('signing out removes the data from the device before another user signs in', async ({ page }) => {
  await signIn(page, `u${randomUUID()}`);
  await create(page, 'Secreto');
  await expect(page.getByRole('listitem')).toHaveText('Secreto');
  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page.getByRole('button', { name: 'Entrar con una cuenta de prueba' })).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const databases = await indexedDB.databases();
        const name = databases.find((d) => d.name?.startsWith('firestore/'))?.name;
        if (!name) return 0;
        const db = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open(name);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
        const stores = [...db.objectStoreNames].filter((s) => s.startsWith('remoteDocuments'));
        const counts = await Promise.all(
          stores.map(
            (store) =>
              new Promise<number>((resolve) => {
                const request = db.transaction(store).objectStore(store).count();
                request.onsuccess = () => resolve(request.result);
              }),
          ),
        );
        db.close();
        return counts.reduce((a, b) => a + b, 0);
      }),
    )
    .toBe(0);

  await signIn(page, `u${randomUUID()}`);
  await expect(page.getByText('Todavía no tienes personajes')).toBeVisible();
});

test('unsent changes survive another user signing in and out on the same device', async ({
  page,
  context,
}) => {
  const [ana, beto] = [`u${randomUUID()}`, `u${randomUUID()}`];
  const start = page.getByRole('button', { name: 'Entrar con una cuenta de prueba' });
  const leave = page.getByRole('button', { name: 'Salir' });
  await signIn(page, ana);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await create(page, 'Sin enviar');
  await leave.click();
  await expect(page.getByText('Cerrando sesión…')).toBeVisible();
  await expect(page.getByLabel('Nombre del personaje')).toHaveCount(0);
  await expect(start).toBeVisible();

  await context.setOffline(false);
  await signIn(page, beto);
  await expect(page.getByText('Todavía no tienes personajes')).toBeVisible();
  await leave.click();
  await expect(start).toBeVisible();

  await signIn(page, ana);
  await expect(page.getByRole('listitem')).toHaveText('Sin enviar');
});

test('unsent changes survive an expired session followed by another user', async ({
  page,
  context,
  request,
}) => {
  const [ana, beto] = [`u${randomUUID()}`, `u${randomUUID()}`];
  const start = page.getByRole('button', { name: 'Entrar con una cuenta de prueba' });
  const accounts = 'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/demo-pathfinder/accounts';
  const headers = { Authorization: 'Bearer owner' };
  const setDisabled = async (disableUser: boolean) => {
    const found = await request.post(`${accounts}:lookup`, {
      headers,
      data: { email: [`${ana}@example.com`] },
    });
    const { localId } = (await found.json()).users[0];
    const updated = await request.post(`${accounts}:update`, { headers, data: { localId, disableUser } });
    expect(updated.ok()).toBe(true);
  };

  await signIn(page, ana);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await create(page, 'Sin enviar');
  await expect(page.getByRole('listitem')).toHaveText('Sin enviar');
  await setDisabled(true);
  // Only the change stays unsent; the session check gets through and ends the session.
  await context.route('http://127.0.0.1:8080/**', (route) => route.abort());
  await context.setOffline(false);
  await page.reload();
  await expect(start).toBeVisible();
  await context.unroute('http://127.0.0.1:8080/**');

  await signIn(page, beto);
  await expect(page.getByText('Todavía no tienes personajes')).toBeVisible();
  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(start).toBeVisible();

  await setDisabled(false);
  await signIn(page, ana);
  await expect(page.getByRole('listitem')).toHaveText('Sin enviar');
});

test('signing out in two tabs at once ends in both', async ({ page, context }) => {
  const user = `u${randomUUID()}`;
  await signIn(page, user);
  await page.evaluate(() => navigator.serviceWorker.ready);
  const other = await context.newPage();
  await other.goto(`/?user=${user}`);
  await expect(other.getByRole('heading', { name: 'Mis personajes' })).toBeVisible();
  await context.setOffline(true);
  await create(page, 'Sin enviar');
  await page.getByRole('button', { name: 'Salir' }).click();
  await other.waitForTimeout(1500);
  await other.getByRole('button', { name: 'Salir' }).click();
  for (const tab of [page, other]) {
    await expect(tab.getByRole('button', { name: 'Entrar con una cuenta de prueba' })).toBeVisible();
  }
});

test('signing out in one tab leaves the other usable', async ({ page, context }) => {
  const user = `u${randomUUID()}`;
  await signIn(page, user);
  const other = await context.newPage();
  await other.goto(`/?user=${user}`);
  await expect(other.getByRole('heading', { name: 'Mis personajes' })).toBeVisible();

  await page.getByRole('button', { name: 'Salir' }).click();
  await expect(page.getByRole('button', { name: 'Entrar con una cuenta de prueba' })).toBeVisible();
  await other.getByRole('button', { name: 'Entrar con una cuenta de prueba' }).click();
  await create(other, 'Desde la otra');
  await expect(other.getByRole('listitem')).toHaveText('Desde la otra');
  await other.reload();
  await expect(other.getByRole('listitem')).toHaveText('Desde la otra');
});

test('the app opens and saves without a connection', async ({ page, context, browser }) => {
  const user = `u${randomUUID()}`;
  await signIn(page, user);
  await page.evaluate(() => navigator.serviceWorker.ready);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Sin conexión.')).toBeVisible();
  await create(page, 'Sin red');
  await expect(page.getByRole('listitem')).toHaveText('Sin red');
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveText('Sin red');

  await context.setOffline(false);
  const second = await browser.newPage();
  await signIn(second, user);
  await expect(second.getByRole('listitem')).toHaveText('Sin red', { timeout: 20_000 });
  await second.close();
});

test('screens have no detectable accessibility violations', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Hojas de personaje' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await signIn(page, `u${randomUUID()}`);
  await create(page, 'Ana');
  await expect(page.getByRole('listitem')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
