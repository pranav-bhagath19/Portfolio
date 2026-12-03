import fs from "node:fs";
import path from "node:path";

const PUBLIC_DIR = path.resolve("public");
const CSS_DIR = path.join(PUBLIC_DIR, "css");

function walk(dir, exts) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, exts));
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

const usedClasses = new Set();
const htmlAndJs = walk(PUBLIC_DIR, [".html", ".js"]);

for (const file of htmlAndJs) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(/class\s*=\s*"([^"]+)"/g)) {
    for (const token of m[1].split(/\s+/)) {
      const clean = token.replace(/\$\{[^}]*\}/g, "").trim();
      if (clean && !clean.endsWith("-") && /^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(clean)) {
        usedClasses.add(clean);
      }
    }
  }
  for (const m of src.matchAll(/class\s*=\s*'([^']+)'/g)) {
    for (const token of m[1].split(/\s+/)) {
      const clean = token.replace(/\$\{[^}]*\}/g, "").trim();
      if (clean && !clean.endsWith("-") && /^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(clean)) {
        usedClasses.add(clean);
      }
    }
  }
  for (const m of src.matchAll(/classList\.(?:add|toggle|remove|contains)\(\s*["']([a-zA-Z0-9_-]+)["']/g)) {
    usedClasses.add(m[1]);
  }
}

const definedClasses = new Set();
for (const file of walk(CSS_DIR, [".css"])) {
  const css = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const m of css.matchAll(/\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
    definedClasses.add(m[1]);
  }
}

const unstyled = [...usedClasses].filter((c) => !definedClasses.has(c)).sort();
console.log(`Used classes: ${usedClasses.size}`);
console.log(`Defined CSS classes: ${definedClasses.size}`);
console.log(`Unstyled classes (${unstyled.length}):`, unstyled);
if (unstyled.length > 0) process.exitCode = 1;
