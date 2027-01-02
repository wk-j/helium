// Makes dist: the modules and their types, one file with all styles, the fonts, and what pages without React use.
import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { $ } from "bun";
import { renderToStaticMarkup } from "react-dom/server";
import { CreatureShapes } from "../src/face.tsx";
import { animals, monsters, plants, robots } from "../src/index.ts";

const root = join(import.meta.dir, "..");
const [src, dist] = [join(root, "src"), join(root, "dist")];

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
// Nothing but the sources: with the whole of tsconfig.json, dist would mirror the repository.
await $`bunx tsc --ignoreConfig --target ES2023 --lib ES2023,DOM,DOM.Iterable --module ESNext --moduleResolution Bundler --jsx react-jsx --strict --noUncheckedIndexedAccess --rewriteRelativeImportExtensions --verbatimModuleSyntax --skipLibCheck --types react --declaration --rootDir ${src} --outDir ${dist} ${join(src, "index.ts")}`;

// The imports of styles.css are put in their place as they are, so that nothing rewrites light-dark() or a layer.
const styles = await Bun.file(join(src, "styles.css")).text();
const parts = await Promise.all(styles.split("\n").map(async (line) => {
  const file = /^@import "\.\/(.+)";$/.exec(line)?.[1];
  return file ? `/* ${file} */\n${(await Bun.file(join(src, file)).text()).trim()}` : line;
}));
await Bun.write(join(dist, "styles.css"), parts.join("\n"));

for (const file of ["fonts.css", "fonts", "static"]) await cp(join(src, file), join(dist, file), { recursive: true });
// A file for each set, so that a page loads only the one it uses.
for (const [file, set] of Object.entries({ creatures: animals, monsters, plants, robots })) {
  await Bun.write(join(dist, `${file}.svg`), renderToStaticMarkup(<svg xmlns="http://www.w3.org/2000/svg"><CreatureShapes sets={[set]} /></svg>));
}
