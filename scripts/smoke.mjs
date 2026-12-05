import fs from "node:fs";
import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import { createServer } from "vite";
fs.mkdirSync("test-results", { recursive: true });
const server = await createServer({
  server: { host: "127.0.0.1", port: 5174 },
});
await server.listen();
const browser = await chromium.launch({
  executablePath:
    process.platform === "linux"
      ? await serverChromium.executablePath()
      : undefined,
  headless: true,
  args: process.platform === "linux" ? serverChromium.args : [],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
page.setDefaultTimeout(8000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5174");
await page.waitForFunction(() => window.cedar?.()?.player);
await page.screenshot({ path: "test-results/cedar-title.png" });
await page.click("#start");
async function finishDialogue() {
  for (let i = 0; i < 15; i++) {
    if (await page.locator("#dialogue").isHidden()) break;
    await page.locator("#choices button").first().click();
  }
}
await finishDialogue();
await page.keyboard.down("d");
await page.waitForTimeout(700);
await page.keyboard.up("d");
const moved = await page.evaluate(() => window.cedar().player.x);
if (moved < 150) throw Error("Movement failed");
await page.evaluate(() => window.cedar().player.setPosition(770, 410));
await page.waitForTimeout(400);
console.log(
  "before E",
  await page.evaluate(() => ({
    x: window.cedar().player.x,
    phase: window.cedar().phase,
    paused: window.cedar().paused,
    active: window.cedar().narrative.active,
  })),
);
await page.keyboard.down("e");
await page.waitForTimeout(100);
await page.keyboard.up("e");
await page.locator("#dialogue").waitFor({ state: "visible" });
await finishDialogue();
if (!(await page.evaluate(() => !!window.cedar().bridge)))
  throw Error("Bridge failed");
await page.evaluate(() => window.cedar().player.setPosition(2700, 410));
await page.waitForTimeout(200);
console.log(
  "before E",
  await page.evaluate(() => ({
    x: window.cedar().player.x,
    phase: window.cedar().phase,
    paused: window.cedar().paused,
    active: window.cedar().narrative.active,
  })),
);
await page.keyboard.down("e");
await page.waitForTimeout(100);
await page.keyboard.up("e");
await page.locator("#dialogue").waitFor({ state: "visible" });
await finishDialogue();
if ((await page.evaluate(() => window.cedar().phase)) !== "battle")
  throw Error("Arena failed");
await page.screenshot({ path: "test-results/cedar-game.png" });
await page.click("#journal");
if (await page.locator("#modal").isHidden()) throw Error("Journal failed");
await page.click("#close");
// Exercise combat collision logic and narrative handoff without waiting through three cycles.
for (let i = 0; i < 3; i++) {
  await page.evaluate(() => {
    const w = window.cedar();
    w.player.setPosition(3330, 410);
    w.bossState = "rest";
    w.lastAttack = -9999;
    w.attack();
  });
}
await finishDialogue();
if (await page.locator("#ending").isHidden()) throw Error("Ending failed");
await page.reload();
await page.waitForFunction(() => window.cedar?.()?.player);
await page.click("#resume");
if (await page.locator("#ending").isHidden()) throw Error("Resume failed");
if (errors.length) throw Error(errors.join("\n"));
console.log(
  "PASS: boot, movement, bridge, arena, journal, combat-to-dialogue, ending, save/resume; no browser exceptions",
);
await browser.close();
await server.close();
