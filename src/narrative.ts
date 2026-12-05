import { Story } from "inkjs";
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
      this.active = false;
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
