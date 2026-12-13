import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { computeVolume, volumeScene } from "../src/scenes/matematica/volume.js";
import { computePressure, RHO, G, P0_KPA } from "../src/scenes/fisica/pressao.js";
import { computeFraction, normalizeFractionParams } from "../src/scenes/matematica/fracoes.js";
import { computeEnergy, energyAt, G as G_ENERGIA } from "../src/scenes/fisica/energia.js";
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
  assert.equal(SCENES.length, 4);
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

test("frações equivalentes: a/b = (a·k)/(b·k), área preservada", () => {
  const casos = [[2, 3, 2, 4, 6], [1, 2, 3, 3, 6], [3, 4, 2, 6, 8],
    [2, 5, 4, 8, 20], [5, 8, 3, 15, 24], [1, 7, 4, 4, 28]];
  for (const [a, b, k, ea, eb] of casos) {
    const f = computeFraction(a, b, k);
    assert.equal(f.equivalentNumerator, ea);
    assert.equal(f.equivalentDenominator, eb);
    assert.ok(Math.abs(f.value - a / b) < 1e-12);
    assert.ok(Math.abs(f.paintedArea - f.equivalentPaintedArea) < 1e-12);
    assert.ok(Math.abs(ea / eb - a / b) < 1e-12);
  }
});

test("frações: parâmetros normalizados mantêm 1 ≤ a < b e 2 ≤ k ≤ 4", () => {
  assert.deepEqual(normalizeFractionParams({ a: 7, b: 3, k: 2 }), { a: 2, b: 3, k: 2 });
  assert.deepEqual(normalizeFractionParams({ a: 0, b: 1, k: 9 }), { a: 1, b: 2, k: 4 });
  assert.deepEqual(normalizeFractionParams({ a: 2, b: 3, k: 1 }), { a: 2, b: 3, k: 2 });
  for (let b = 2; b <= 8; b++)
    for (let a = 1; a <= 7; a++) {
      const n = normalizeFractionParams({ a, b, k: 3 });
      assert.ok(n.a >= 1 && n.a < n.b, `a=${a} b=${b}`);
    }
});

test("energia: Ep = Ec e v = √(2gh) (m=2 kg, h=5 m → 98 J, ≈9,9 m/s)", () => {
  assert.equal(G_ENERGIA, 9.8);
  const e = computeEnergy(2, 5);
  assert.ok(Math.abs(e.potentialJ - 98) < 1e-9);
  assert.ok(Math.abs(e.kineticJ - 98) < 1e-9);
  assert.ok(Math.abs(e.speedMs - Math.sqrt(98)) < 1e-12);
  assert.ok(Math.abs(e.speedMs - 9.9) < 0.01);
  // Velocidade final independe da massa; energia escala com m e h.
  assert.ok(Math.abs(computeEnergy(5, 5).speedMs - e.speedMs) < 1e-12);
  assert.ok(Math.abs(computeEnergy(5, 5).potentialJ - 245) < 1e-9);
  assert.ok(Math.abs(computeEnergy(0.5, 1).potentialJ - 4.9) < 1e-9);
});

test("energia: durante a descida Ep + Ec é constante", () => {
  for (const f of [0, 0.25, 0.5, 0.75, 1]) {
    const now = energyAt(2, 5, f);
    assert.ok(Math.abs(now.potentialJ + now.kineticJ - 98) < 1e-9, `f=${f}`);
    assert.ok(Math.abs(now.heightM - 5 * (1 - f)) < 1e-12);
    assert.ok(Math.abs(0.5 * 2 * now.speedMs ** 2 - now.kineticJ) < 1e-9);
  }
  const meio = energyAt(2, 5, 0.5);
  assert.ok(Math.abs(meio.potentialJ - 49) < 1e-9);
  assert.ok(Math.abs(meio.kineticJ - 49) < 1e-9);
});

test("volume: legenda lista só as camadas existentes", () => {
  assert.equal(volumeScene.legendFor({ a: 4, b: 3, c: 3 }).length, 3);
  assert.equal(volumeScene.legendFor({ a: 4, b: 3, c: 1 })[0].label, "camada 1");
  assert.equal(volumeScene.legendFor({ a: 5, b: 4, c: 4 }).length, 4);
});
