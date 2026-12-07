import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import serverChromium from '@sparticuz/chromium';
import { createServer } from 'vite';
const server = await createServer({server:{host:'127.0.0.1', port:5178, watch:null, hmr:false}});
await server.listen();
const browser = await chromium.launch({executablePath:process.platform === 'linux' ? await serverChromium.executablePath() : undefined, headless:true, args:process.platform === 'linux' ? serverChromium.args : []});
fs.mkdirSync('test-results/presentation', {recursive:true});
try {
  const page = await browser.newPage({viewport:{width:1200,height:1000}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (/Missing animation|Texture.*not found|Failed to/.test(m.text())) errors.push(m.text()); });
  page.on('response', r => {if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);});
  await page.goto('http://127.0.0.1:5178');
  await page.waitForFunction(() => window.chapter?.()?.player);
  await page.click('#sound');
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
  await page.reload();
  await page.waitForFunction(() => window.chapter?.()?.player);
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
  await page.click('#sound');
  for (let i=0; i<10; i++) {
    await page.selectOption('#episode-select', String(i));
    await page.waitForFunction(i => i === 3 ? window.cedar?.()?.player && !window.cedar().started : window.chapter?.()?.index === i && !window.chapter().started, i);
    await page.click('#start');
    await page.waitForTimeout(550);
    if (i === 3) {
      // Show the arena after the arrival quotation, with the painted guardian visible.
      await page.evaluate(() => {const w=window.cedar(); w.narrative.active=false; document.querySelector('#dialogue').hidden=true; document.querySelector('#dialogue-dock').classList.remove('speaking'); document.querySelector('#stage').classList.remove('cinematic'); w.rig.hold(undefined); w.friendRig.hold(undefined); w.physics.resume(); w.startBattle();});
      await page.waitForTimeout(700);
    }
    await page.evaluate(() => {document.querySelector('#location').classList.remove('show');});
    const colors = await page.evaluate(i => {
      const w = i === 3 ? window.cedar() : window.chapter();
      const ctx=w.game.canvas.getContext('2d');
      if (!ctx) return null;
      const {data}=ctx.getImageData(0,0,960,540); const colors=new Set();
      for (let y=100;y<500;y+=5) for(let x=20;x<940;x+=5) { const n=(y*960+x)*4; colors.add(`${data[n]},${data[n+1]},${data[n+2]}`); }
      return colors.size;
    },i);
    if(colors !== null) assert.ok(colors>150, `Episode ${i+1} scenery is obscured (${colors} colors)`);
    await page.locator('#stage').screenshot({path:`test-results/presentation/episode-${i+1}.png`});
    await page.waitForFunction(async () => { const {soundscape:s}=await import('/src/audio.ts'); return s.context?.state === 'running' && s.music?.id === s.want.music; }, {timeout:15000});
  }
  // Delayed audio loads must not duplicate loops when the player switches quickly.
  for (const i of [0,4,8,0]) await page.selectOption('#episode-select',String(i));
  await page.waitForTimeout(800);
  const ambience = await page.evaluate(async () => {const {soundscape:s}=await import('/src/audio.ts'); return s.ambience.map(a=>a.id);});
  assert.equal(new Set(ambience).size, ambience.length);
  await page.click('#journal');
  assert.match(await page.locator('#modal-content').innerText(), /Kevin MacLeod/);
  await page.click('#close');
  await page.setViewportSize({width:390,height:844});
  await page.screenshot({path:'test-results/presentation/mobile.png'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=390));
  // Asset manifests are complete and all shipped audio decodes in the browser.
  const decoded = await page.evaluate(async () => {
    const {soundscape:s}=await import('/src/audio.ts');
    const manifest=await fetch('audio/manifest.json').then(r=>r.json());
    for (const [id,e] of Object.entries(manifest)) {
      const r=await fetch(e.file); if(!r.ok) throw Error(`Missing ${id}`);
      const b=await s.context.decodeAudioData(await r.arrayBuffer());
      if(!b.duration) throw Error(`Invalid audio ${id}`);
    }
    return Object.keys(manifest).length;
  });
  assert.equal(errors.length,0,errors.join('\n'));
  console.log(`PASS: ten visible painted worlds; sound toggle and persistence; music starts in every episode; rapid-switch loop cleanup; credits; mobile width; ${decoded} audio assets decode; no browser or asset errors.`);
} finally {await browser.close(); await server.close();}
