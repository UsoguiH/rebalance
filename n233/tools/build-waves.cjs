#!/usr/bin/env node
/* Bundles the vendored Distortion Waves engine (vendor/distortion-waves,
   MIT, Jakub Antalik) into one plain script, waves.js, that sets
   window.DistortionWaves = { WaveController, defaultStyle, PALETTES }.

   Each TypeScript file is transpiled to CommonJS with the TypeScript
   compiler and wrapped in a tiny module table, so the page needs no build
   step of its own. Run: node tools/build-waves.cjs (from n233/). Needs the
   `typescript` package, local or global. */

const fs = require("fs");
const path = require("path");

function loadTs() {
  try {
    return require("typescript");
  } catch {
    const { execSync } = require("child_process");
    const root = execSync("npm root -g").toString().trim();
    return require(path.join(root, "typescript"));
  }
}
const ts = loadTs();

const here = path.resolve(__dirname, "..");
const src = path.join(here, "vendor", "distortion-waves");
const order = ["model", "renderer", "capture", "controller"];

const modules = order.map((name) => {
  const code = fs.readFileSync(path.join(src, name + ".ts"), "utf8");
  const out = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, removeComments: false },
    fileName: name + ".ts",
  }).outputText;
  return `  "./${name}": function (module, exports, require) {\n${out}\n  },`;
});

const license = fs.readFileSync(path.join(src, "LICENSE"), "utf8").trim();

const bundle = `/*! Distortion Waves — bundled from vendor/distortion-waves by tools/build-waves.cjs.
${license.replace(/\*\//g, "* /")}
*/
(function () {
  "use strict";
  var defs = {
${modules.join("\n")}
  };
  var cache = {};
  function require(id) {
    if (cache[id]) return cache[id].exports;
    var module = (cache[id] = { exports: {} });
    defs[id](module, module.exports, require);
    return module.exports;
  }
  var model = require("./model");
  var controller = require("./controller");
  window.DistortionWaves = {
    WaveController: controller.WaveController,
    defaultStyle: model.defaultStyle,
    PALETTES: model.PALETTES,
  };
})();
`;

fs.writeFileSync(path.join(here, "waves.js"), bundle);
console.log("waves.js", (bundle.length / 1024).toFixed(1) + " KB");
