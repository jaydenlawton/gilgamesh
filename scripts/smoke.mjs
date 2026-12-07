import fs from "node:fs";
import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import { createServer } from "vite";
fs.mkdirSync("test-results", { recursive: true });
const server = await createServer({
  server: { host: "127.0.0.1", port: 5174, watch: null, hmr: false },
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
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5174");
  await page.selectOption("#episode-select", "3");
  await page.waitForFunction(() => window.cedar?.()?.player);
  await page.click("#start");
  await page.locator("#attribution").waitFor();
  if (
    !(await page
      .locator("#attribution")
      .textContent()
      .then((s) => s.includes("Direct quotation")))
  )
    throw Error("Quotation attribution missing");
  if (!(await page.evaluate(() => window.cedar().textures.exists("layer-cedar-world"))))
    throw Error("Painted forest missing");
  if (!(await page.locator("#portrait").getAttribute("style")).includes("data:image/png"))
    throw Error("Painted dialogue portrait missing");
  async function checkDialogueAbove() {
    const boxes = await page.evaluate(() => {
      const dock = document.querySelector("#dialogue-dock").getBoundingClientRect();
      const game = document.querySelector("#stage").getBoundingClientRect();
      return { bottom: dock.bottom, top: game.top };
    });
    if (boxes.bottom > boxes.top) throw Error("Dialogue overlaps the playfield");
  }
  await checkDialogueAbove();
  if (!(await page.locator("#dialogue").getAttribute("class")).includes("cinematic"))
    throw Error("Cinematic quotation styling missing");
  await page.screenshot({ path: "test-results/cedar-dialogue.png" });
  await page.locator("#choices button").click();
  if (!(await page.locator("#line").textContent()).includes("nothing but wind"))
    throw Error("Supplied mortality quotation missing");
  if (!(await page.locator("#attribution").textContent()).includes("Y 142–144"))
    throw Error("Supplied reference missing");
  async function dialogue(choice = 0) {
    for (let i = 0; i < 35; i++) {
      if (await page.locator("#dialogue").isHidden()) return;
      const b = page.locator("#choices button");
      await b.nth((await b.count()) > 1 ? choice : 0).click();
    }
    throw Error("Dialogue stuck");
  }
  async function key(k) {
    await page.keyboard.down(k);
    await page.waitForTimeout(100);
    await page.keyboard.up(k);
  }
  async function warp(x) {
    await page.evaluate((x) => {
      const w = window.cedar();
      w.player.setPosition(x, 410).setVelocity(0).setAccelerationX(0);
    }, x);
    await page.waitForTimeout(300);
  }
  await dialogue();
  await page.waitForTimeout(300);
  await dialogue();
  // Exercise the shortened approach with actual keyboard input.
  await warp(2290);
  await page.keyboard.down("d"); await page.keyboard.down(" ");
  await page.waitForTimeout(800);
  await page.keyboard.up(" "); await page.keyboard.up("d");
  await page.waitForTimeout(150);
  if ((await page.evaluate(() => window.cedar().player.x)) < 2470)
    throw Error("Short approach gap is not reachable");
  // Sample grounded walking on the safe arena approach, clear of thorns.
  await warp(2710);
  await page.keyboard.down("d"); await page.waitForTimeout(170);
  const pose1 = await page.evaluate(() => window.cedar().rig.sprite.frame.name);
  await page.waitForTimeout(130);
  const pose2 = await page.evaluate(() => window.cedar().rig.sprite.frame.name);
  await page.keyboard.up("d");
  if (pose1 === pose2) throw Error("Walk animation frozen");
  await warp(2700);
  await key("e");
  await page.locator("#dialogue").waitFor({ state: "visible" });
  await dialogue();
  if ((await page.evaluate(() => window.cedar().phase)) !== "battle")
    throw Error("Arena failed");
  // Demonstrate the actual Shamash interaction: no damage until E beside Enkidu.
  await page.evaluate(() => {
    const w = window.cedar();
    w.bossState = "call";
    w.bossTimer = w.playTime + 10000;
    w.player.setPosition(3070, 410);
  });
  await key("e");
  await page.locator("#dialogue").waitFor({ state: "visible" });
  await dialogue();
  if ((await page.evaluate(() => window.cedar().bossState)) !== "rest")
    throw Error("Winds failed to expose guardian");
  await page.screenshot({ path: "test-results/cedar-game.png" });
  await page.click("#journal");
  if (await page.locator("#modal").isHidden())
    throw Error("Sources panel failed");
  await page.click("#close");
  // Directly exercise all three valid strikes; attack cycle timing is tested separately below.
  for (let i = 0; i < 3; i++)
    await page.evaluate(() => {
      const w = window.cedar();
      w.player.setPosition(3330, 410).setFlipX(false);
      w.bossState = "rest";
      w.lastAttack = -9999;
      w.attack();
    });
  await dialogue();
  if ((await page.evaluate(() => window.cedar().phase)) !== "aftermath")
    throw Error("Missing playable aftermath");
  if (!(await page.locator("#ending").isHidden()))
    throw Error("Ending should require cedar-door interaction");
  await warp(3620);
  await key("e");
  await page.locator("#dialogue").waitFor({ state: "visible" });
  await dialogue();
  if (await page.locator("#ending").isHidden())
    throw Error("Door ending failed");
  await page.reload();
  await page.waitForFunction(() => window.cedar?.()?.player);
  await page.click("#resume");
  if (await page.locator("#ending").isHidden()) throw Error("Resume failed");
  // Fresh run starts at the shortened forest approach.
  await page.click("#restart");
  await page.waitForFunction(() => window.cedar?.()?.player);
  await page.click("#start");
  await dialogue(); await page.waitForTimeout(300); await dialogue();
  // Damage cooldown/reset, multi-wave and falling-rock phase, and pause freeze.
  await page.evaluate(() => {
    const w = window.cedar();
    w.startBattle();
    w.bossHealth = 1;
    w.bossState = "warn";
    w.bossTimer = 0;
  });
  await page.waitForTimeout(120);
  if (
    !(await page.evaluate(
      () =>
        window.cedar().secondWaveAt > 0 && window.cedar().rocks.length === 1,
    ))
  )
    throw Error("Second phase hazards missing");
  await page.click("#pause");
  const t = await page.evaluate(() => window.cedar().playTime);
  await page.waitForTimeout(200);
  if ((await page.evaluate(() => window.cedar().playTime)) !== t)
    throw Error("Combat timer runs while paused");
  await page.click("#pause");
  await page.evaluate(() => {
    const w = window.cedar();
    for (let i = 0; i < 3; i++) {
      w.lastHit = -9999;
      w.damage();
    }
  });
  if (
    !(await page.evaluate(
      () =>
        window.cedar().health === 3 &&
        window.cedar().bossHealth === 3 &&
        window.cedar().rocks.length === 0,
    ))
  )
    throw Error("Encounter reset failed");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  if (
    (await page
      .locator("#stage")
      .evaluate((el) => el.getBoundingClientRect().right)) > 390
  )
    throw Error("Narrow game viewport overflows");
  await page.evaluate(() => window.cedar().talk("plea", () => {}));
  if (!(await page.locator("#line").textContent()).includes("living slave"))
    throw Error("Supplied mercy quotation missing");
  await checkDialogueAbove();
  await page.screenshot({ path: "test-results/mobile.png" });
  await page.locator("#choices button").click();
  if ((await page.locator("#stage").getAttribute("class") || "").includes("cinematic"))
    throw Error("Cinematic framing persists into adapted dialogue");
  await dialogue();
  if (errors.length) throw Error(errors.join("\n"));
  console.log(
    "PASS: animated movement; attributed quotes; short approach; dream conversation; Shamash; three-hit battle; playable door aftermath; save/resume; damage reset; phase-two hazards; pause; narrow viewport; no browser exceptions.",
  );
} finally {
  await browser.close();
  await server.close();
}
