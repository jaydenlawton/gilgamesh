import { Story } from "inkjs";
import { allCast, badgeUrl } from "./characters";
const badges = Object.fromEntries(Object.entries(allCast).map(([name, art]) => [name, badgeUrl(art)]));
export class Narrative {
  story: Story;
  active = false;
  constructor(
    data: object,
    private finish: () => void,
  ) {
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
      const line = this.story.Continue() || "";
      document.querySelector("#line")!.textContent = line;
      document.querySelector("#speaker")!.textContent =
        this.story.currentTags
          ?.find((t) => t.startsWith("speaker:"))
          ?.slice(8)
          .trim() || "THE CEDAR FOREST";
      const speaker = document.querySelector("#speaker")!.textContent || "";
      const dialogue = document.querySelector<HTMLElement>("#dialogue")!;
      let portrait = document.querySelector<HTMLElement>("#portrait");
      if (!portrait) {
        portrait = document.createElement("div");
        portrait.id = "portrait";
        portrait.setAttribute("aria-hidden", "true");
        dialogue.prepend(portrait);
      }
      portrait.hidden = !badges[speaker];
      portrait.style.backgroundImage = badges[speaker] ? `url("${badges[speaker]}")` : "none";
      dialogue.classList.toggle("has-portrait", !portrait.hidden);
      const cinematic = this.story.currentTags?.find(t => t.startsWith("cinematic:"))?.slice(10).trim();
      dialogue.classList.toggle("cinematic", !!cinematic);
      document.querySelector("#stage")?.classList.toggle("cinematic", !!cinematic);
      let attribution = document.querySelector<HTMLElement>("#attribution");
      if (!attribution) {
        attribution = document.createElement("small");
        attribution.id = "attribution";
        document.querySelector("#line")!.after(attribution);
      }
      const source = this.story.currentTags
        ?.find((t) => t.startsWith("source:"))
        ?.slice(7)
        .trim();
      attribution.textContent =
        source || "Original adaptation · not a quotation";
      document.querySelector("#dialogue")!.classList.toggle("quoted", !!source);
      if (this.story.currentChoices.length) this.renderChoices();
      else this.button("Continue →", () => this.next());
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
    this.story.currentChoices.forEach((c) =>
      this.button(c.text, () => {
        this.story.ChooseChoiceIndex(c.index);
        this.next();
      }),
    );
  }
  button(text: string, fn: () => void) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    document.querySelector("#choices")!.append(b);
  }
}
