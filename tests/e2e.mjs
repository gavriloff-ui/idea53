import { chromium } from 'playwright';
const base = process.env.E2E_BASE || 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const email = `test${Date.now()}@example.com`;
const log = (...args) => console.log(...args);
try {
  await page.goto(base + '/', { waitUntil: 'domcontentloaded' });
  log('home:', await page.title());
  await page.screenshot({ path: 'tests/home.png', fullPage: false });

  await page.goto(base + '/register');
  await page.getByLabel('Имя').fill('Тестовый Покупатель');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Пароль').fill('password123');
  await page.getByRole('button', { name: 'Создать аккаунт' }).click();
  await page.waitForURL('**/account');
  log('registered:', email);

  await page.goto(base + '/product/kuhnya-liniya');
  await page.getByRole('button', { name: 'Добавить в корзину' }).click();
  await page.waitForTimeout(400);
  log('cart count:', await page.locator('.cartLink span').textContent());

  await page.goto(base + '/cart');
  log('cart item:', await page.locator('.cartItem h2').textContent());
  await page.getByRole('link', { name: /Перейти к оформлению/ }).click();
  await page.waitForURL('**/checkout');
  await page.getByLabel('Имя').fill('Тестовый Покупатель');
  await page.getByLabel('Телефон').fill('+7 999 123-45-67');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel(/Согласен/).check();
  await page.getByRole('button', { name: 'Подтвердить заказ' }).click();
  await page.waitForURL('**/order/**', { timeout: 20000 });
  const orderUrl = page.url();
  log('order page:', orderUrl);
  log('order heading:', await page.locator('.orderThanks h1').innerText());
  log('order status:', await page.locator('.orderStatus b').innerText());
  await page.screenshot({ path: 'tests/order.png', fullPage: true });

  await page.goto(base + '/account');
  log('account orders:', await page.locator('.orderRow').count());
  await page.getByRole('button', { name: 'Выйти' }).click();
  await page.waitForURL(base + '/');

  await page.goto(base + '/login');
  await page.getByLabel('E-mail').fill(process.env.ADMIN_EMAIL || 'admin@idea.local');
  await page.getByLabel('Пароль').fill(process.env.ADMIN_PASSWORD || 'admin12345');
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForURL('**/account');
  log('admin logged in');

  await page.goto(base + '/admin/orders');
  log('admin order rows:', await page.locator('.adminRow').count());
  await page.locator('.adminRow').first().click();
  await page.waitForURL('**/admin/orders/**');
  const statusSelect = page.locator('select[name=status]');
  await statusSelect.selectOption('CONFIRMED');
  await page.getByRole('button', { name: 'Сохранить статус' }).click();
  await page.waitForTimeout(600);
  log('admin detail status:', await page.locator('select[name=status]').inputValue());
  await page.screenshot({ path: 'tests/admin-order.png', fullPage: true });

  await page.goto(orderUrl);
  log('public status after update:', await page.locator('.orderStatus b').innerText());
} finally {
  await browser.close();
}
