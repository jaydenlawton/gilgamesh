import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Story } from 'inkjs';
const data = JSON.parse(fs.readFileSync('public/campaign.json', 'utf8'));
const source = fs.readFileSync('story/campaign.ink', 'utf8');
const knots = [...source.matchAll(/^=== (\w+) ===/gm)].map(m => m[1]);
function drain(s) {
  let text = '', count = 0;
  while (s.canContinue) { assert.ok(++count < 100); text += s.Continue(); }
  return text;
}
test('all campaign conversations and every immediate choice terminate', () => {
  for (const knot of knots) {
    const s = new Story(data); s.ChoosePathString(knot);
    assert.ok(drain(s).length);
    const state = s.state.ToJson();
    for (let choice = 0; choice < s.currentChoices.length; choice++) {
      const b = new Story(data); b.state.LoadJson(state); b.ChooseChoiceIndex(choice);
      assert.ok(drain(b).length); assert.equal(b.currentChoices.length, 0, knot);
    }
  }
});
test('supplied quotations have source labels; suspect transcription words are not silently corrected', () => {
  let quotes = 0;
  for (const knot of knots) {
    const s = new Story(data); s.ChoosePathString(knot);
    while (s.canContinue) {
      const line = s.Continue();
      if (line.includes('“')) { quotes++; assert.ok(s.currentTags.some(t => t.startsWith('source:')), knot); }
      assert.doesNotMatch(line, /Enkidy|Giglamesh|hastedned|\bhte\b|Clib|Urul/);
    }
  }
  assert.ok(quotes >= 12);
});
test('abridged story preserves the causes and fixed outcomes of the epic', () => {
  for (const [knot, expected] of [['e8_mid', /asleep|sleep/], ['e9_loss', /snake|serpent/], ['e5_end', /twelve|12/], ['e7_mid', /Stone Ones/], ['e9_intro', /plant/]]) {
    const s = new Story(data); s.ChoosePathString(knot); assert.match(drain(s), expected);
  }
});
test('adaptation stays within compact dialogue budgets', () => {
  for (const [file, max] of [['story/campaign.ink', 1700], ['story/cedar.ink', 550]]) {
    const lines = fs.readFileSync(file, 'utf8').split('\n').filter(l => !/^\s*(#|VAR|===|->|~)/.test(l));
    assert.ok(lines.join(' ').split(/\s+/).length <= max, file);
  }
});
