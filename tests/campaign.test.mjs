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
test('fixed outcomes are stated before effort, with different dialogue choices', () => {
  for (const [knot, expected] of [['e8_mid',/cannot make this particular trial winnable/],['e9_mid',/not a hidden reaction test/],['e5_sit',/cannot change the epic/]]) {
    const s = new Story(data); s.ChoosePathString(knot); assert.match(drain(s), expected);
  }
});
