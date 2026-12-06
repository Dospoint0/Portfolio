// Package a portable copy of the same page, including the SQLite engine and fonts.
import { readFileSync, writeFileSync } from "node:fs";
const site = new URL("../site/", import.meta.url);
const read = (file, encoding = "utf8") =>
  readFileSync(new URL(file, site), encoding);
const uri = (file, type) =>
  "data:" + type + ";base64," + read(file, null).toString("base64");
let html = read("solarspell.html").replaceAll(
  'href="index.html#experience"',
  'href="https://dospoint0.github.io/Portfolio/#experience"',
);
const css = read("style.css").replace(
  /url\((?:["'])?(vendor\/[^)'"]+)(?:["'])?\)/g,
  (_, file) =>
    "url(" +
    uri(file, file.endsWith(".woff2") ? "font/woff2" : "font/ttf") +
    ")",
);
html = html.replace(
  /<link rel="stylesheet" href="style.css"\s*\/?>/,
  () => "<style>" + css + "</style>",
);
html = html.replaceAll(
  '"mark.svg"',
  '"' + uri("mark.svg", "image/svg+xml") + '"',
);
html = html.replace(
  /<script src="(vendor\/[^"]+)" defer><\/script>/g,
  (_, file) =>
    '<script src="' + uri(file, "text/javascript") + '" defer></script>',
);
html = html.replace(
  '"solarspell-icon.png"',
  '"' + uri("solarspell-icon.png", "image/png") + '"',
);
html = html.replace(
  '<script src="theme.js"></script>',
  () => "<script>" + read("theme.js") + "</script>",
);
let app = read("app.mjs").replace(
  /from (['"])(\.\/[^'"]+\.mjs)\1/g,
  (_, quote, path) => 'from "' + uri(path, "text/javascript") + '"',
);
const binary =
  '<script type="application/octet-stream" id="sqlite-binary">' +
  read("vendor/sql-wasm.wasm", null).toString("base64") +
  "</script>";
html = html.replace(
  /<script type="module" src="app.mjs"><\/script>/,
  () => binary + '<script type="module">' + app + "</script>",
);
// Include the notices when distributing the single-file edition independently.
const licenses = ["D3", "TOM-SELECT", "SQLJS", "INTER", "INSTRUMENT"].map(
  (name) => read("vendor/" + name + "-LICENSE"),
);
html = html.replace(
  "</body>",
  () =>
    '<script type="text/plain" id="third-party-notices">' +
    licenses.join("\n\n") +
    "</script></body>",
);
const output = new URL("../SolarSPELL Portfolio.html", import.meta.url);
writeFileSync(output, html);
console.log("Created " + output.pathname);
