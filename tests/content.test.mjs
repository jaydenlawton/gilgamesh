import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Story } from "inkjs";
const data = JSON.parse(fs.readFileSync("public/cedar.json", "utf8"));
function drain(s) {
  let text = "";
  for (let n = 0; s.canContinue; n++) {
    assert.ok(n < 80);
    text += s.Continue();
  }
  return text;
}
test("every conversation branch terminates", () => {
  for (const knot of [
    "arrival",
    "bridge",
    "forest",
    "dream",
    "warning",
    "winds",
    "plea",
    "aftermath",
    "door",
  ]) {
    const first = new Story(data);
    first.ChoosePathString(knot);
    assert.ok(drain(first).length > 10);
    const count = first.currentChoices.length;
    for (let i = 0; i < count; i++) {
      const s = new Story(data);
      s.ChoosePathString(knot);
      drain(s);
      s.ChooseChoiceIndex(i);
      assert.ok(drain(s).length > 10);
      assert.equal(s.currentChoices.length, 0);
    }
  }
});
test("three plea responses preserve fixed literary outcome", () => {
  const values = [];
  for (let i = 0; i < 3; i++) {
    const s = new Story(data);
    s.ChoosePathString("plea");
    drain(s);
    s.ChooseChoiceIndex(i);
    assert.match(drain(s), /not an alternate rescue/);
    values.push(s.variablesState.response);
  }
  assert.deepEqual(values, ["listened", "friend", "fame"]);
});
test("bridge choice changes later conversation and survives Ink serialization", () => {
  for (let i = 0; i < 2; i++) {
    const s = new Story(data);
    s.ChoosePathString("bridge");
    drain(s);
    s.ChooseChoiceIndex(i);
    drain(s);
    assert.equal(s.variablesState.wounded_tree, i === 1);
    const restored = new Story(data);
    restored.state.LoadJson(s.state.ToJson());
    restored.ChoosePathString("forest");
    const line = drain(restored);
    assert.match(line, i ? /branches shook/ : /tree is still there/);
  }
});
test("verified quotation and source tag are present, brackets survive compilation", () => {
  const s = new Story(data);
  s.ChoosePathString("aftermath");
  const quote = s.Continue();
  assert.match(quote, /\[My friend\]/);
  assert.ok(s.currentTags.some((t) => t.includes("NOT Helle")));
  const a = new Story(data);
  a.ChoosePathString("arrival");
  assert.match(
    a.Continue(),
    /If I die, I will only have made a name for myself/,
  );
  assert.ok(a.currentTags.some((t) => t.startsWith("source:")));
});
test("challenging map preserves safe checkpoint ground and has three hazards", () => {
  const m = JSON.parse(fs.readFileSync("public/maps/cedar.json", "utf8"));
  const o = m.layers[0].objects;
  for (const x of [120, 1250, 3050])
    assert.ok(
      o.some((r) => r.type === "ground" && x >= r.x && x < r.x + r.width),
    );
  assert.equal(o.filter((r) => r.type === "hazard").length, 3);
});
