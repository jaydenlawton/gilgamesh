import fs from "node:fs";
import { Compiler } from "inkjs/compiler/Compiler";
for (const name of ["cedar", "campaign"]) {
  const story = new Compiler(fs.readFileSync(`story/${name}.ink`, "utf8")).Compile();
  fs.writeFileSync(`public/${name}.json`, story.ToJson());
  console.log(`Compiled story/${name}.ink → public/${name}.json`);
}
