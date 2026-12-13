import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { computeVolume } from "../src/scenes/matematica/volume.js";
import { computePressure, RHO, G, P0_KPA } from "../src/scenes/fisica/pressao.js";
import { SCENES, validateManifest, defaultParams } from "../src/scenes/manifest.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("volume: V = a × b × c", () => {
  assert.deepEqual(computeVolume(4, 3, 3), { base: 12, total: 36 });
  assert.deepEqual(computeVolume(5, 4, 4), { base: 20, total: 80 });
  assert.deepEqual(computeVolume(2, 2, 1), { base: 4, total: 4 });
});

test("pressão: p = p₀ + ρgh com ρ=1000, g=9,8, p₀=101,3 kPa", () => {
  assert.equal(RHO, 1000); assert.equal(G, 9.8); assert.equal(P0_KPA, 101.3);
  const at2 = computePressure(2);
  assert.ok(Math.abs(at2.gaugeKpa - 19.6) < 1e-9);
  assert.ok(Math.abs(at2.totalKpa - 120.9) < 1e-9);
  const at25 = computePressure(2.5);
  assert.ok(Math.abs(at25.gaugeKpa - 24.5) < 1e-9);
  assert.ok(Math.abs(at25.totalKpa - 125.8) < 1e-9);
  assert.ok(Math.abs(computePressure(0).totalKpa - 101.3) < 1e-9);
});

test("manifesto: todas as cenas cumprem o contrato mathlab.iso/1", () => {
  assert.deepEqual(validateManifest(), []);
  assert.equal(SCENES.length, 2);
  for (const scene of SCENES) {
    const params = defaultParams(scene);
    for (let i = 0; i < 4; i++) {
      const content = scene.stepContent(params, i);
      assert.ok(content.title && content.text && content.formula, `${scene.id} passo ${i}`);
    }
    assert.ok(scene.describe(params).length > 40, `${scene.id} descrição acessível`);
  }
});

test("schema do contrato existe e declara mathlab.iso/1", () => {
  const schema = JSON.parse(readFileSync(join(root, "schema/mathlab-iso-1.schema.json"), "utf8"));
  assert.equal(schema.$id, "mathlab.iso/1");
  assert.equal(schema.properties.contract.const, "mathlab.iso/1");
});

test("site sem chamadas externas: nenhum http(s) em HTML/CSS/JS", () => {
  const files = ["index.html"];
  const walk = dir => {
    for (const name of readdirSync(join(root, dir))) {
      const rel = join(dir, name);
      if (statSync(join(root, rel)).isDirectory()) walk(rel);
      else if (/\.(js|css)$/.test(name)) files.push(rel);
    }
  };
  walk("src"); walk("assets/css");
  for (const file of files) {
    const content = readFileSync(join(root, file), "utf8");
    assert.ok(!/https?:\/\//.test(content), `${file} contém URL externa`);
  }
});

test("identidade MathLab presente em assets/brand", () => {
  for (const name of ["logo-circular.svg", "logotipo.svg", "favicon.svg"]) {
    const content = readFileSync(join(root, "assets/brand", name), "utf8");
    assert.ok(content.includes("data:image/jpeg;base64,"), name);
    assert.ok(content.length > 5000, name);
  }
});
