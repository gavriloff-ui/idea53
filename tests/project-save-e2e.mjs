import { chromium } from 'playwright';
const base='http://localhost:3000'; const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1440,height:1000}});
const email=`project${Date.now()}@example.com`;

try{
 await p.goto(base+'/register');
 await p.getByLabel('Имя').fill('Проект Тест'); await p.getByLabel('E-mail').fill(email); await p.getByLabel('Пароль').fill('password123');
 await p.getByRole('button',{name:'Создать аккаунт'}).click(); await p.waitForURL('**/account');
 await p.goto(base+'/constructor',{waitUntil:'domcontentloaded'});
 const f=p.frameLocator('iframe.plannerFrame');
 await f.getByRole('button',{name:'Сохранить конфигурацию'}).waitFor({timeout:30000});
 await p.waitForTimeout(1800);
 await f.getByRole('button',{name:'Сохранить конфигурацию'}).click({force:true});
 await p.locator('.constructorToast').waitFor({timeout:8000});
 console.log('toast:',await p.locator('.constructorToast').innerText());
 await p.goto(base+'/account');
 console.log('projects:',await p.locator('.projectRow').count());
 console.log('project first:',await p.locator('.projectRow').first().innerText());
} catch(e) { console.log('ERR', e.message); } finally { await b.close(); }
