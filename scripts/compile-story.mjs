import fs from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
const story = new Compiler(
  fs.readFileSync("story/cedar.ink", "utf8"),
).Compile();
fs.writeFileSync("public/cedar.json", story.ToJson());
console.log("Compiled story/cedar.ink → public/cedar.json");
