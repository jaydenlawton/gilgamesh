import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Story } from "inkjs";
const data = JSON.parse(fs.readFileSync("public/cedar.json", "utf8"));
test("every linear episode knot terminates with dialogue", () => {
  for (const knot of ["arrival", "bridge", "warning", "aftermath"]) {
    const s = new Story(data);
    s.ChoosePathString(knot);
    let n = 0;
    while (s.canContinue) {
      s.Continue();
      assert.ok(++n < 30);
    }
    assert.ok(n >= 3);
    assert.equal(s.currentChoices.length, 0);
  }
});
test("each plea choice reaches the fixed ending with a distinct reflection", () => {
  const results = [];
  for (let i = 0; i < 3; i++) {
    const s = new Story(data);
    s.ChoosePathString("plea");
    while (s.canContinue) s.Continue();
    assert.equal(s.currentChoices.length, 3);
    s.ChooseChoiceIndex(i);
    let text = "";
    while (s.canContinue) text += s.Continue();
    assert.match(text, /not Humbaba's fate/);
    results.push(s.variablesState.response);
  }
  assert.deepEqual(results, ["listened", "friend", "fame"]);
});
test("Tiled map has supported layers, terrain, and safe resume points", () => {
  const m = JSON.parse(fs.readFileSync("public/maps/cedar.json", "utf8"));
  assert.equal(m.type, "map");
  const ground = m.layers
    .find((l) => l.name === "terrain")
    .objects.filter((o) => o.type === "ground");
  for (const x of [120, 1250, 3050])
    assert.ok(ground.some((r) => x >= r.x && x < r.x + r.width));
  assert.ok(m.layers[0].objects.find((o) => o.type === "bridge"));
});
