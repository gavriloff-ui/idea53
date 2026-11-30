import { chromium } from 'playwright';
const base='http://localhost:3000'; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:1000}});
try{
 await p.goto(base+'/constructor',{waitUntil:'domcontentloaded'});
 const f=p.frameLocator('iframe.plannerFrame');
 await f.getByRole('button',{name:/Добавить в корзину/}).waitFor({timeout:30000});
 await p.waitForTimeout(2000);
 await f.getByRole('button',{name:/Добавить в корзину/}).click({force:true});
 await p.locator('.constructorToast').waitFor({timeout:5000});
 await p.goto(base+'/cart');
 console.log('cart:',await p.locator('.cartItem h2').first().innerText(), await p.locator('.cartSummary .summaryTotal b').innerText());
 await p.getByRole('link',{name:/Перейти к оформлению/}).click();
 await p.waitForURL('**/checkout');
 await p.getByLabel('Имя').fill('Конструктор Тест');
 await p.getByLabel('Телефон').fill('+7 999 555-44-33');
 await p.getByLabel('E-mail').fill('config@example.com');
 await p.getByLabel(/Согласен/).check();
 await p.getByRole('button',{name:'Подтвердить заказ'}).click();
 await p.waitForURL('**/order/**',{timeout:20000});
 console.log('order url',p.url());
 console.log('order item',await p.locator('.orderLine span').first().innerText());
 console.log('order total',await p.locator('.orderItems .summaryTotal b').innerText());
} finally { await b.close(); }
