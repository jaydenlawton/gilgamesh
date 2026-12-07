import Phaser from 'phaser';
import { Compiler } from 'inkjs/full';
import inkSource from '../story/gilgamesh.ink?raw';
import { GAME_W, FONT } from '../config';

// One Ink story is shared by the whole game, so choices (like sparing Humbaba)
// are remembered in later episodes.
type InkStory = ReturnType<Compiler['Compile']>;
let story: InkStory | null = null;

export function getStory(): InkStory {
  if (!story) story = new Compiler(inkSource).Compile();
  return story;
}

// the box sits at the top of the screen so it never hides the characters
const BOX = { x: 12, y: 8, w: GAME_W - 24, h: 94 };
const COLORS = {
  box: 0x2a1d16, border: 0xe8c170, text: '#f3e6c8', name: '#e8c170', narrator: '#c9b48f',
  quoteBox: 0xeadbb4, quoteBorder: 0x6b4a2b, quoteText: '#3b2414', ref: '#7a5532',
};

export class DialogueBox {
  private container: Phaser.GameObjects.Container;
  private bg: Phaser.GameObjects.Graphics;
  private nameText: Phaser.GameObjects.Text;
  private bodyText: Phaser.GameObjects.Text;
  private refText: Phaser.GameObjects.Text;
  private arrow: Phaser.GameObjects.Text;
  private choiceTexts: Phaser.GameObjects.Text[] = [];
  private choiceBg: Phaser.GameObjects.Graphics;
  private typing?: Phaser.Time.TimerEvent;
  private fullText = '';
  private onKey?: (key: string) => void;
  active = false;

  constructor(private scene: Phaser.Scene) {
    this.bg = scene.add.graphics();
    this.choiceBg = scene.add.graphics();
    this.nameText = scene.add.text(BOX.x + 12, BOX.y + 7, '', { fontFamily: FONT, fontSize: '12px', fontStyle: 'bold', color: COLORS.name });
    this.bodyText = scene.add.text(BOX.x + 12, BOX.y + 23, '', {
      fontFamily: FONT, fontSize: '12px', color: COLORS.text, lineSpacing: 3, wordWrap: { width: BOX.w - 24 },
    });
    this.refText = scene.add.text(BOX.x + BOX.w - 26, BOX.y + BOX.h - 6, '', { fontFamily: FONT, fontSize: '10px', color: COLORS.ref }).setOrigin(1, 1);
    this.arrow = scene.add.text(BOX.x + BOX.w - 14, BOX.y + BOX.h - 18, '▼', { fontFamily: FONT, fontSize: '10px', color: COLORS.name });
    this.container = scene.add.container(0, 0, [this.bg, this.choiceBg, this.nameText, this.bodyText, this.refText, this.arrow]);
    this.container.setScrollFactor(0).setDepth(1000).setVisible(false);
    scene.tweens.add({ targets: this.arrow, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 });

    scene.input.keyboard!.on('keydown', (e: KeyboardEvent) => {
      if (this.active && !e.repeat) this.onKey?.(e.code);
    });
  }

  // Runs one knot of the Ink script and resolves when the conversation is over.
  async play(knot: string) {
    const s = getStory();
    s.ChoosePathString(knot);
    this.active = true;
    this.container.setVisible(true);
    while (true) {
      while (s.canContinue) {
        const line = (s.Continue() ?? '').trim();
        if (line) await this.showLine(line, s.currentTags ?? []);
      }
      if (s.currentChoices.length === 0) break;
      const pick = await this.showChoices(s.currentChoices.map((c) => c.text));
      s.ChooseChoiceIndex(pick);
    }
    this.container.setVisible(false);
    this.active = false;
  }

  getVar<T>(name: string): T {
    return getStory().variablesState.$(name) as T;
  }

  setVar(name: string, value: number | boolean | string) {
    getStory().variablesState.$(name, value);
  }

  private drawBox(quote: boolean) {
    this.bg.clear();
    this.bg.fillStyle(quote ? COLORS.quoteBox : COLORS.box, 0.96).fillRect(BOX.x, BOX.y, BOX.w, BOX.h);
    this.bg.lineStyle(2, quote ? COLORS.quoteBorder : COLORS.border).strokeRect(BOX.x, BOX.y, BOX.w, BOX.h);
    if (quote) this.bg.lineStyle(1, COLORS.quoteBorder, 0.5).strokeRect(BOX.x + 4, BOX.y + 4, BOX.w - 8, BOX.h - 8);
  }

  private showLine(line: string, tags: string[]) {
    const quote = tags.includes('quote');
    const ref = tags.find((t) => t.startsWith('ref:'))?.slice(4).trim() ?? '';
    let speaker = '';
    let text = line;
    const m = line.match(/^([A-Z][A-Za-z\- ]{0,24}):\s(.*)$/);
    if (m) [, speaker, text] = m;
    const narrator = speaker === 'Narrator';
    if (narrator) speaker = '';

    this.drawBox(quote);
    this.choiceTexts.forEach((t) => t.destroy());
    this.choiceTexts = [];
    this.nameText.setText(speaker).setColor(quote ? COLORS.quoteText : COLORS.name);
    this.bodyText.setY(speaker ? BOX.y + 23 : BOX.y + 14);
    this.bodyText.setColor(quote ? COLORS.quoteText : narrator ? COLORS.narrator : COLORS.text);
    this.refText.setText(quote ? ref : '');
    this.fullText = quote ? `“${text.replace(/ \/ /g, '\n')}”` : text;
    if (quote) this.scene.sound.play('lyre_pluck_1', { volume: 0.4 });

    // typewriter effect; the first key press finishes the line, the next one moves on
    this.bodyText.setText('');
    this.arrow.setVisible(false);
    let i = 0;
    this.typing?.remove();
    this.typing = this.scene.time.addEvent({
      delay: quote ? 22 : 16,
      repeat: this.fullText.length - 1,
      callback: () => {
        i++;
        this.bodyText.setText(this.fullText.slice(0, i));
        if (i % 4 === 0 && !quote) this.scene.sound.play('text_blip', { volume: 0.12 });
        if (i >= this.fullText.length) this.arrow.setVisible(true);
      },
    });

    return new Promise<void>((resolve) => {
      this.onKey = (code) => {
        if (!['Space', 'Enter', 'KeyE', 'KeyX'].includes(code)) return;
        if (this.bodyText.text.length < this.fullText.length) {
          this.typing?.remove();
          this.bodyText.setText(this.fullText);
          this.arrow.setVisible(true);
        } else {
          this.onKey = undefined;
          resolve();
        }
      };
    });
  }

  private showChoices(options: string[]) {
    this.arrow.setVisible(false);
    let selected = 0;
    // choices go in a small box under the dialogue box
    const h = options.length * 16 + 12;
    const w = 300;
    const x = BOX.x + BOX.w - w;
    const y = BOX.y + BOX.h + 4;
    this.choiceBg.clear().fillStyle(COLORS.box, 0.96).fillRect(x, y, w, h).lineStyle(2, COLORS.border).strokeRect(x, y, w, h);
    this.choiceTexts = options.map((o, i) =>
      this.scene.add.text(x + 10, y + 7 + i * 16, o, { fontFamily: FONT, fontSize: '12px', color: COLORS.text }).setScrollFactor(0).setDepth(1001),
    );
    const refresh = () =>
      this.choiceTexts.forEach((t, i) => {
        t.setText((i === selected ? '▶ ' : '   ') + options[i]);
        t.setColor(i === selected ? COLORS.name : COLORS.text);
      });
    refresh();
    return new Promise<number>((resolve) => {
      this.onKey = (code) => {
        if (code === 'ArrowUp' || code === 'KeyW') selected = (selected + options.length - 1) % options.length;
        else if (code === 'ArrowDown' || code === 'KeyS') selected = (selected + 1) % options.length;
        else if (['Space', 'Enter', 'KeyE'].includes(code)) {
          this.onKey = undefined;
          this.scene.sound.play('ui_confirm', { volume: 0.4 });
          this.choiceTexts.forEach((t) => t.destroy());
          this.choiceTexts = [];
          this.choiceBg.clear();
          resolve(selected);
          return;
        } else return;
        this.scene.sound.play('ui_click', { volume: 0.3 });
        refresh();
      };
    });
  }
}
