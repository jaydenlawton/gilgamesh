import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import serverChromium from '@sparticuz/chromium';
import { createServer } from 'vite';
fs.mkdirSync('test-results', { recursive: true });
const server = await createServer({ server: { host: '127.0.0.1', port: 5176 } });
await server.listen();
const browser = await chromium.launch({ executablePath: process.platform === 'linux' ? await serverChromium.executablePath() : undefined, headless: true, args: process.platform === 'linux' ? serverChromium.args : [] });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 1050 } });
  page.setDefaultTimeout(10000);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:5176');
  await page.waitForFunction(() => window.chapter?.()?.player);
  assert.equal(await page.locator('#episode-select option').count(), 10);
  async function key(k, ms = 90) { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); await page.waitForTimeout(60); }
  async function warp(x, y = 410) { await page.evaluate(({x,y}) => window.chapter().player.setPosition(x,y).setVelocity(0).setAccelerationX(0), {x,y}); await page.waitForTimeout(120); }
  async function talk() {
    for (let n = 0; n < 40; n++) {
      if (await page.locator('#dialogue').isHidden()) return;
      await page.locator('#choices button').first().click();
    }
    throw Error('Dialogue did not terminate');
  }
  async function speak(x, y = 410) { await warp(x,y); await key('e'); await page.locator('#dialogue').waitFor({ state:'visible' }); await talk(); }
  async function start(index, x = 300) {
    await page.selectOption('#episode-select', String(index));
    await page.waitForFunction(index => window.chapter?.()?.index === index && window.chapter().phase === 0 && !window.chapter().started, index);
    await page.click('#start');
    if (index === 0) {
      const initial = await page.evaluate(() => window.chapter().player.x);
      await key('d', 400);
      assert.ok((await page.evaluate(() => window.chapter().player.x)) > initial + 20);
      const ground = await page.evaluate(() => window.chapter().player.y);
      await key(' ', 140);
      assert.ok((await page.evaluate(() => window.chapter().player.y)) < ground - 20, 'Jump must lift the player');
    }
    await speak(x);
    assert.equal(await page.evaluate(() => window.chapter().phase), 1);
  }
  async function finished(index) {
    await page.locator('#ending').waitFor({ state:'visible' });
    const progress = await page.evaluate(() => JSON.parse(localStorage.getItem('gilgamesh.campaign.v1')));
    assert.ok(progress.completed.includes(index), `Completion ${index} not persisted`);
    assert.equal(errors.length, 0, errors.join('\n'));
    console.log(`PASS episode ${index + 1}`);
  }
  await start(0);
  await warp(475); await key('x', 1500);
  assert.equal(await page.evaluate(() => window.chapter().phase), 2);
  await speak(690); await warp(1100,225); await page.waitForTimeout(150);
  assert.equal(await page.evaluate(() => window.chapter().collected), 1);
  await speak(1960); await finished(0);

  await start(1); await speak(560);
  const before = await page.evaluate(() => window.chapter().deer[0].x);
  await page.waitForTimeout(200);
  assert.ok((await page.evaluate(() => window.chapter().deer[0].x)) > before);
  await speak(2020); await finished(1);

  await start(2);
  for (let hit = 0; hit < 3; hit++) {
    await page.evaluate(() => { const w = window.chapter(); w.enemyX = 320; w.enemyState = 'rest'; w.enemyDue = w.timeActive + 5000; });
    await warp(280); await key('x');
  }
  await talk(); await finished(2);

  await start(4, 190);
  // A solo hit cannot harm the bull; Enkidu's hold is a required mechanic.
  await page.evaluate(() => { const w = window.chapter(); w.enemyX = 320; w.enemyState = 'rest'; w.enemyDue = w.timeActive + 8000; });
  await warp(290); await key('x'); assert.equal(await page.evaluate(() => window.chapter().hits), 0);
  for (let hit = 0; hit < 4; hit++) {
    await page.evaluate(() => { const w = window.chapter(); w.enemyX = 360; w.enemyState = 'rest'; w.enemyDue = w.timeActive + 8000; });
    await warp(190); await key('e'); await warp(310); await key('x');
  }
  await talk(); await finished(4);

  await start(5, 340); await key('x');
  assert.equal(await page.evaluate(() => window.chapter().phase), 1);
  await warp(1020,305); await speak(340);
  assert.equal(await page.evaluate(() => window.chapter().phase), 2);
  await warp(1490,285); await speak(340); await speak(340); await finished(5);

  await start(6); await speak(970);
  assert.equal(await page.evaluate(() => window.chapter().checkpoint), 970);
  await speak(2040); await finished(6);

  await start(7); await speak(1480);
  await page.evaluate(() => { const w = window.chapter(); w.timeActive = Math.ceil(w.timeActive / 1400) * 1400; });
  await key('e'); assert.equal(await page.evaluate(() => window.chapter().strokes), 0);
  for (let stroke = 0; stroke < 5; stroke++) {
    await page.evaluate(() => { const w = window.chapter(); w.timeActive = Math.ceil(w.timeActive / 1400) * 1400 + 650; }); await key('e');
  }
  assert.equal(await page.evaluate(() => window.chapter().phase), 3);
  assert.equal(await page.evaluate(() => window.chapter().checkpoint), 2050);
  await speak(2100); await finished(7);

  await start(8);
  await page.evaluate(() => { const w = window.chapter(); w.floodStart = w.timeActive - 39000; }); await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.chapter().collected), 0);
  for (const [x,y] of [[590,365],[850,290],[1160,340],[1460,265]]) await warp(x,y);
  assert.equal(await page.evaluate(() => window.chapter().collected), 4);
  await speak(1800,340); await warp(2000); await key('e');
  assert.equal(await page.evaluate(() => window.chapter().phase), 3);
  await key('e'); await key('e');
  await page.evaluate(() => { const w = window.chapter(); w.timeActive = w.sleepStart + 9500; }); await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => window.chapter().bread.length), 7);
  await talk(); await finished(8);

  await start(9); await warp(600,380);
  assert.equal(await page.evaluate(() => window.chapter().swim), true);
  await warp(900,430); assert.equal(await page.evaluate(() => window.chapter().collected), 1);
  await speak(1400); assert.equal(await page.evaluate(() => window.chapter().checkpoint), 1400); await warp(1400); await key('e');
  assert.equal(await page.evaluate(() => window.chapter().phase), 3);
  await key('x'); assert.equal(await page.evaluate(() => window.chapter().phase), 3);
  await page.evaluate(() => { const w = window.chapter(); w.lossDue = w.timeActive + 10; }); await page.waitForTimeout(150);
  await talk(); await speak(2080,294); await finished(9);

  // Repeated scene switches reset state and preserve the permanent dialogue area.
  await start(0); await page.screenshot({ path:'test-results/campaign-uruk.png' });
  await page.evaluate(() => window.chapter().talk('e0_mid'));
  const bounds = await page.evaluate(() => ({ dock: document.querySelector('#dialogue-dock').getBoundingClientRect().bottom, game: document.querySelector('#stage').getBoundingClientRect().top }));
  assert.ok(bounds.dock <= bounds.game);
  await page.screenshot({ path:'test-results/campaign-dialogue.png' });
  await page.setViewportSize({width:390,height:844}); await page.waitForTimeout(200);
  assert.ok(await page.evaluate(() => document.querySelector('#dialogue-dock').getBoundingClientRect().bottom <= document.querySelector('#stage').getBoundingClientRect().top));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 390));
  await page.screenshot({ path:'test-results/campaign-mobile.png' });
  await talk(); await page.reload(); await page.waitForFunction(() => window.chapter?.()?.player);
  assert.equal(await page.locator('#episode-select').inputValue(), '0');
  assert.match(await page.locator('#progress').textContent(), /9\/10/);
  assert.equal(errors.length, 0, errors.join('\n'));
  console.log('PASS: all nine added episodes, distinct mechanics, fixed outcomes, scene switching, persistence, desktop/mobile dialogue clearance.');
} finally { await browser.close(); await server.close(); }
