import { Story } from "inkjs";
import { portraitUrl } from "./art/stage";
import { soundscape } from "./audio";

/** Which painted bust speaks for each name. Gilgamesh's changes with his mourning dress. */
let heroSpec = "gilgamesh";
export function setHeroPortrait(spec: string) { heroSpec = spec; }
const SPEAKERS: Record<string, string> = {
  ENKIDU: "enkidu", SHAMHAT: "shamhat", CITIZEN: "citizen", TRAVELLER: "traveller", SIDURI: "siduri",
  "UR-SHANABI": "urshanabi", UTNAPISHTIM: "utnapishtim", "UTNAPISHTIM’S WIFE": "wife", HUMBABA: "humbaba",
  "SCORPION GUARDIAN": "scorpion", ISHTAR: "ishtar", NARRATOR: "narrator", SHEPHERD: "shepherd",
};
const title = (s: string) => s.toLowerCase().replace(/(^|[\s’'\-])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase());
/** Supplied citation tags are long; show the reference, keep the caveats in the sources page. */
export function citation(source: string) {
  return source
    .replace(/^Supplied quotation( excerpt)?\s*·\s*/i, "")
    .replace(/;?\s*(transcription|exact line)[^.;]*[.;]?/gi, "")
    .replace(/\s*Transcription unverified\.?/i, "")
    .replace(/[;.\s]+$/, "");
}

export class Narrative {
  story: Story;
  active = false;
  constructor(data: object, private finish: () => void) {
    this.story = new Story(data);
  }
  start(knot: string) {
    this.story.ChoosePathString(knot);
    this.active = true;
    document.querySelector("#dialogue-dock")!.classList.add("speaking");
    document.querySelector("#dialogue")!.removeAttribute("hidden");
    this.next();
  }
  next() {
    const choices = document.querySelector("#choices")!;
    choices.replaceChildren();
    if (this.story.canContinue) {
      const text = (this.story.Continue() || "").trim();
      const tags = this.story.currentTags ?? [];
      const speaker = tags.find(t => t.startsWith("speaker:"))?.slice(8).trim() || "NARRATOR";
      const source = tags.find(t => t.startsWith("source:"))?.slice(7).trim();
      const cinematic = tags.find(t => t.startsWith("cinematic:"))?.slice(10).trim();
      window.dispatchEvent(new CustomEvent("gilgamesh-speaker", { detail: speaker }));
      document.querySelector("#speaker")!.textContent = speaker === "NARRATOR" ? "" : title(speaker);
      const dialogue = document.querySelector<HTMLElement>("#dialogue")!;
      let portrait = document.querySelector<HTMLElement>("#portrait");
      if (!portrait) {
        portrait = document.createElement("div");
        portrait.id = "portrait";
        portrait.setAttribute("aria-hidden", "true");
        dialogue.prepend(portrait);
      }
      const spec = speaker === "GILGAMESH" ? heroSpec : SPEAKERS[speaker];
      portrait.hidden = !spec;
      portrait.style.backgroundImage = spec ? `url("${portraitUrl(spec)}")` : "none";
      dialogue.classList.toggle("narrator", speaker === "NARRATOR");
      dialogue.classList.toggle("cinematic", !!cinematic);
      document.querySelector("#stage")?.classList.toggle("cinematic", !!cinematic);
      let attribution = document.querySelector<HTMLElement>("#attribution");
      if (!attribution) {
        attribution = document.createElement("small");
        attribution.id = "attribution";
        document.querySelector("#line")!.after(attribution);
      }
      attribution.textContent = source ? citation(source) : "";
      attribution.hidden = !source;
      dialogue.classList.toggle("quoted", !!source);
      if (source) soundscape.quote();
      const line = document.querySelector<HTMLElement>("#line")!;
      line.textContent = text;
      line.classList.remove("reveal"); void line.offsetWidth; line.classList.add("reveal");
      soundscape.blip();
      if (this.story.currentChoices.length) this.renderChoices();
      else this.button("Continue", () => this.next(), true);
    } else if (this.story.currentChoices.length) this.renderChoices();
    else {
      document.querySelector("#stage")?.classList.remove("cinematic");
      this.active = false;
      document.querySelector("#dialogue-dock")!.classList.remove("speaking");
      document.querySelector("#dialogue")!.setAttribute("hidden", "");
      this.finish();
    }
  }
  renderChoices() {
    document.querySelector("#choices")!.replaceChildren();
    this.story.currentChoices.forEach((c) =>
      this.button(c.text, () => {
        soundscape.ui("click");
        this.story.ChooseChoiceIndex(c.index);
        this.next();
      }),
    );
  }
  button(text: string, fn: () => void, primary = false) {
    const choices = document.querySelector("#choices")!;
    if (primary) choices.replaceChildren();
    const b = document.createElement("button");
    b.textContent = text;
    if (primary) b.className = "continue";
    b.onclick = () => { if (primary) soundscape.ui("page"); fn(); };
    choices.append(b);
  }
}
