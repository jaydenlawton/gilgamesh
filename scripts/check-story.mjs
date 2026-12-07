// Compiles the Ink script and lists every quote, so we can check them against our reading notes.
import { readFileSync } from 'node:fs';
import { Compiler } from 'inkjs/full';

const source = readFileSync(new URL('../src/story/gilgamesh.ink', import.meta.url), 'utf8');
const compiler = new Compiler(source);
const story = compiler.Compile();
if (compiler.errors.length) {
  console.error(compiler.errors.join('\n'));
  process.exit(1);
}

let count = 0;
for (const line of source.split('\n')) {
  if (line.includes('#quote') && !line.trim().startsWith('//')) {
    count++;
    const ref = line.split('#ref:')[1]?.trim();
    console.log(`${count}. [${ref}]`);
  }
}
console.log(`\nStory compiled. ${count} quotes, ${story.mainContentContainer.namedContent.size} knots.`);
