/** Small HTML overlays above the canvas: banner, interaction prompt, location card. */
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;

/** The old in-canvas banner, now crisp HTML type. Same API as the Phaser text it replaced. */
export class Banner {
  text = '';
  setText(t: string) { this.text = t; const el = $('#banner'); el.textContent = t; el.hidden = !t; return this; }
  setVisible(v: boolean) { $('#banner').hidden = !v || !this.text; return this; }
  setColor(c: string) { $('#banner').style.color = c; return this; }
}

/** A small "E · Speak" tag floating above whatever can be interacted with. fx/fy are 0..1 of the stage. */
export function showPrompt(text: string, fx: number, fy: number) {
  const el = $('#prompt');
  el.innerHTML = `<kbd>E</kbd><span></span>`;
  el.querySelector('span')!.textContent = text;
  el.style.left = `${Math.max(8, Math.min(92, fx * 100))}%`;
  el.style.top = `${Math.max(6, Math.min(80, fy * 100))}%`;
  el.hidden = false;
}
export function hidePrompt() { const el = document.querySelector<HTMLElement>('#prompt'); if (el) { el.hidden = true; el.textContent = ''; } }

let cardTimer = 0;
export function locationCard(place: string, tablet: string) {
  const el = $('#location');
  el.querySelector('strong')!.textContent = place;
  el.querySelector('small')!.textContent = tablet;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(cardTimer); cardTimer = window.setTimeout(() => el.classList.remove('show'), 3600);
}
