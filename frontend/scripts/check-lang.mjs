// Every text of the interface has its Portuguese in src/lib/pt.js and its Spanish in src/lib/es.js, with the same {values}. Run with `yarn check:lang`.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import babel from "@babel/core";

const src = join(dirname(fileURLToPath(import.meta.url)), "../src");
const read = (file) => babel.parseSync(readFileSync(file, "utf8"), { configFile: false, babelrc: false, filename: file, parserOpts: { plugins: ["jsx"] } });

const languages = Object.entries({ Portuguese: "pt", Spanish: "es" }).map(([name, file]) => {
  const texts = new Map();
  babel.traverse(read(join(src, `lib/${file}.js`)), {
    ObjectProperty({ node }) { texts.set(node.key.value ?? node.key.name, node.value.value); },
  });
  return { name, file, texts };
});

const used = new Map(), wrong = [];
for (const entry of readdirSync(src, { recursive: true, withFileTypes: true })) {
  // The files shared with every tool bring their own texts.
  if (!/\.jsx?$/.test(entry.name) || /^moshly/.test(entry.name)) continue;
  const file = join(entry.parentPath, entry.name);
  const at = (node) => `${relative(src, file)}:${node.loc.start.line}`;
  babel.traverse(read(file), {
    CallExpression({ node }) {
      if (node.callee.name !== "t") return;
      const [text] = node.arguments;
      if (text?.type !== "StringLiteral") wrong.push(`${at(node)}  t() needs its English written there`);
      else if (!used.has(text.value)) used.set(text.value, at(node));
    },
    JSXText({ node }) {
      if (/[A-Za-z]{2}/.test(node.value) && !/^\s*Moshly Time/.test(node.value)) wrong.push(`${at(node)}  not in t(): ${node.value.trim()}`);
    },
  });
}

const values = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
for (const { name, file, texts } of languages) {
  for (const [text, where] of used) {
    if (!texts.has(text)) wrong.push(`${where}  no ${name} for: ${text}`);
    else if (values(text) !== values(texts.get(text))) wrong.push(`${where}  other {values} in: ${texts.get(text)}`);
  }
  for (const text of texts.keys()) if (!used.has(text)) wrong.push(`lib/${file}.js  no longer used: ${text}`);
}
if (wrong.length) { console.error(wrong.join("\n")); process.exit(1); }
console.log(`${used.size} texts, all in Portuguese and Spanish.`);
