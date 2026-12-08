import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(fileURLToPath(import.meta.url));
const read = path => readFileSync(join(root, path), "utf8");
const theme = JSON.parse(read("theme/sakura-night.json"));
delete theme.$schema;
const art = read("art/night-art.css").replace(/url\("(branch(?:-lower|-header)?|petal-[1-5])\.svg"\)/g, (_, name) => {
  const bytes = readFileSync(join(root, "art", name + ".svg"));
  return 'url("data:image/svg+xml;base64,' + bytes.toString("base64") + '")';
});
const css = '@scope (html[data-theme="sakura-night-studio:sakura-night"]) {\n' + art + '\n' + read("interface.css") + '\n}\n';
mkdirSync(join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/sakura-night.css"), css);
const entry = read("window.cjs").replace("/* THEME_DATA */ null", () => JSON.stringify(theme))
  .replace("/* CSS_DATA */ null", () => JSON.stringify(css));
writeFileSync(join(root, "gui-experimental.cjs"), entry);
