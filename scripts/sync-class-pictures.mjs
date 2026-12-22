import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

// Exports the app's class pictures as SVG files, so the website never redraws them.
const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
if (args.length && (args[0] !== "--source" || args.length !== 2)) {
  throw new Error("Usage: npm run pictures:sync -- --source <PlanIt project directory>");
}
const sourceRoot = resolve(args[1] || join(websiteRoot, "..", "PlanIt"));
const output = join(websiteRoot, "public", "images", "pictures");

const { CLASS_PICTURE_PACKS: packs } = await import(
  "data:text/javascript," + encodeURIComponent(await readFile(join(sourceRoot, "src/config/classPictures.js"), "utf8")));

const tags = ["Circle", "Defs", "Ellipse", "G", "LinearGradient", "Path", "Rect", "Stop"];
const svg = Object.fromEntries(tags.map(tag => [tag, tag[0].toLowerCase() + tag.slice(1)]));
const { outputText } = ts.transpileModule(
  await readFile(join(sourceRoot, "src/components/ClassIllustrations.jsx"), "utf8"),
  { compilerOptions: { jsx: ts.JsxEmit.React, module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } },
);
const illustrations = {};
const modules = { react: await import("react"), "react-native-svg": svg };
new Function("exports", "require", outputText)(illustrations, name => {
  if (!modules[name]) throw new Error(`Unexpected import in ClassIllustrations.jsx: ${name}`);
  return modules[name];
});

// Mirrors ClassPicture.jsx for a wide card: the 352 × 100 drawing stays pinned to the
// lower right at 1.2 of the 120-unit card height, whatever the card's width.
function render({ id, colors }) {
  const gradient = (name, stops, y2) => h("linearGradient", { id: name, x1: 0, y1: 0, x2: 1, y2 },
    stops.map(([offset, stopColor, stopOpacity]) => h("stop", { key: offset, offset, stopColor, stopOpacity })));
  return renderToStaticMarkup(h("svg", { xmlns: "http://www.w3.org/2000/svg" },
    h("defs", null,
      gradient("sky", [["0%", colors[0]], ["53%", colors[1]], ["100%", colors[2]]], 0.25),
      gradient("shade", [["0%", colors[0], 0.55], ["54%", colors[0], 0.2], ["78%", colors[0], 0.04]], 0)),
    h("rect", { width: "100%", height: "100%", fill: "url(#sky)" }),
    h("svg", { viewBox: "0 0 120 120", preserveAspectRatio: "xMaxYMax meet", overflow: "visible" },
      h("g", { transform: `translate(${120 - 352 * 1.2} 0) scale(1.2)`, strokeLinecap: "round", strokeLinejoin: "round" },
        h(illustrations.classIllustrations[id], { compact: false, task: false, id }))),
    h("rect", { width: "100%", height: "100%", fill: "url(#shade)" })));
}

await mkdir(output, { recursive: true });
for (const { pictures } of packs) {
  for (const picture of pictures) await writeFile(join(output, `${picture.id}.svg`), render(picture) + "\n");
}
await writeFile(join(websiteRoot, "src/content/class-pictures.json"), JSON.stringify(
  packs.map(({ id, premium, pictures }) => ({ id, premium, pictures: pictures.map(picture => picture.id) })), null, 2) + "\n");
console.log(`Exported ${packs.flatMap(pack => pack.pictures).length} class pictures from ${sourceRoot}`);
