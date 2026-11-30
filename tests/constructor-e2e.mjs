import { chromium } from 'playwright';
const base = process.env.E2E_BASE || 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
try {
  await page.goto(base + '/constructor', { waitUntil: 'domcontentloaded' });
  const frame = page.frameLocator('iframe.plannerFrame');
  await frame.getByRole('button', { name: /Добавить в корзину/ }).waitFor({ timeout: 30000 });
  await page.waitForTimeout(2000);
  await frame.getByRole('button', { name: /Добавить в корзину/ }).click({ force: true });
  await page.locator('.constructorToast').waitFor({ timeout: 5000 });
  console.log('toast:', await page.locator('.constructorToast').innerText());
  console.log('cart count:', await page.locator('.cartLink span').textContent());
  await page.goto(base + '/cart');
  console.log('cart config:', await page.locator('.cartItem h2').first().innerText());
  console.log('cart meta:', await page.locator('.cartItem small').first().innerText());
  console.log('cart total:', await page.locator('.cartSummary .summaryTotal b').innerText());
  await page.screenshot({ path: 'tests/constructor-cart.png', fullPage: true });
} finally { await browser.close(); }
