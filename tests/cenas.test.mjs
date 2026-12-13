import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { computeVolume, volumeScene } from "../src/scenes/matematica/volume.js";
import { computePressure, RHO, G, P0_KPA } from "../src/scenes/fisica/pressao.js";
import { computeFraction, normalizeFractionParams } from "../src/scenes/matematica/fracoes.js";
import { computeEnergy, energyAt, G as G_ENERGIA } from "../src/scenes/fisica/energia.js";
import { computeAreaPerimeter } from "../src/scenes/matematica/area-perimetro.js";
import { computePythagoras } from "../src/scenes/matematica/pitagoras.js";
import { computePercent } from "../src/scenes/matematica/porcentagem.js";
import { computePower } from "../src/scenes/matematica/potenciacao.js";
import { computeDensity } from "../src/scenes/fisica/densidade.js";
import { computeBuoyancy, G as G_EMPUXO, RHO_WATER } from "../src/scenes/fisica/empuxo.js";
import { computeLever } from "../src/scenes/fisica/alavanca.js";
import { computeAverageSpeed } from "../src/scenes/fisica/velocidade.js";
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
  assert.equal(SCENES.length, 12);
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

test("área e perímetro: A = a·b (u²) ≠ P = 2(a+b) (u)", () => {
  assert.deepEqual(computeAreaPerimeter(5, 3), { area: 15, perimeter: 16 });
  assert.deepEqual(computeAreaPerimeter(8, 2), { area: 16, perimeter: 20 });
  assert.deepEqual(computeAreaPerimeter(5, 5), { area: 25, perimeter: 20 });
  // Mesmo perímetro, áreas diferentes: área e perímetro são grandezas distintas.
  assert.equal(computeAreaPerimeter(8, 2).perimeter,
    computeAreaPerimeter(5, 5).perimeter);
  assert.notEqual(computeAreaPerimeter(8, 2).area,
    computeAreaPerimeter(5, 5).area);
});

test("Pitágoras: a² = b² + c² (3-4-5 e hipotenusa não inteira)", () => {
  assert.deepEqual(computePythagoras(3, 4),
    { legB2: 9, legC2: 16, hyp2: 25, hyp: 5 });
  assert.deepEqual(computePythagoras(6, 8),
    { legB2: 36, legC2: 64, hyp2: 100, hyp: 10 });
  const naoInteira = computePythagoras(3, 5);
  assert.equal(naoInteira.hyp2, 34);
  assert.ok(Math.abs(naoInteira.hyp - Math.sqrt(34)) < 1e-12);
  assert.ok(Math.abs(naoInteira.hyp - 5.83) < 0.01);
});

test("porcentagem: p% = p/100 aplicado ao total", () => {
  const p = computePercent(35, 200);
  assert.ok(Math.abs(p.fraction - 0.35) < 1e-12);
  assert.ok(Math.abs(p.decimal - 0.35) < 1e-12);
  assert.ok(Math.abs(p.value - 70) < 1e-9);
  assert.ok(Math.abs(computePercent(0, 500).value - 0) < 1e-9);
  assert.ok(Math.abs(computePercent(100, 500).value - 500) < 1e-9);
  assert.ok(Math.abs(computePercent(25, 1000).value - 250) < 1e-9);
  assert.ok(Math.abs(computePercent(10, 50).value - 5) < 1e-9);
});

test("potenciação: multiplicação repetida, expoente 0 vale 1", () => {
  assert.deepEqual(computePower(2, 3), { value: 8, factors: [2, 2, 2] });
  assert.deepEqual(computePower(5, 0), { value: 1, factors: [] });
  assert.deepEqual(computePower(3, 1), { value: 3, factors: [3] });
  assert.deepEqual(computePower(5, 2), { value: 25, factors: [5, 5] });
  assert.equal(computePower(5, 4).value, 625);
  assert.equal(computePower(2, 4).value, 16);
});

test("densidade: d = m/V e flutua/afunda vs. água (1,0 g/cm³)", () => {
  const afunda = computeDensity(120, 100);
  assert.ok(Math.abs(afunda.densityGcm3 - 1.2) < 1e-12);
  assert.equal(afunda.floatsInWater, false);
  const flutua = computeDensity(60, 100);
  assert.ok(Math.abs(flutua.densityGcm3 - 0.6) < 1e-12);
  assert.equal(flutua.floatsInWater, true);
  assert.ok(Math.abs(computeDensity(200, 200).densityGcm3 - 1) < 1e-12);
  assert.ok(Math.abs(computeDensity(400, 50).densityGcm3 - 8) < 1e-12);
});

test("empuxo: E = ρ·V·g e peso aparente = P − E", () => {
  assert.equal(G_EMPUXO, 9.8);
  assert.equal(RHO_WATER, 1000);
  const e = computeBuoyancy(0.010, 12); // 10 L deslocados, bloco de 12 kg
  assert.ok(Math.abs(e.buoyancyN - 98) < 1e-9);
  assert.ok(Math.abs(e.weightN - 117.6) < 1e-9);
  assert.ok(Math.abs(e.apparentWeightN - 19.6) < 1e-9);
  // 1 litro deslocado = 9,8 N de empuxo; sem mergulhar, aparente = peso.
  assert.ok(Math.abs(computeBuoyancy(0.001, 1).buoyancyN - 9.8) < 1e-9);
  assert.ok(Math.abs(computeBuoyancy(0, 5).apparentWeightN - 49) < 1e-9);
  // Empuxo maior que o peso: aparente negativo (tenderia a subir).
  assert.ok(computeBuoyancy(0.020, 2).apparentWeightN < 0);
});

test("alavanca: equilíbrio quando m₁d₁ = m₂d₂", () => {
  assert.deepEqual(computeLever(6, 2, 4, 3),
    { torque1: 12, torque2: 12, balanced: true, heavierSide: 0 });
  const esquerda = computeLever(12, 4, 2, 1);
  assert.equal(esquerda.balanced, false);
  assert.equal(esquerda.heavierSide, 1);
  const direita = computeLever(2, 1, 12, 4);
  assert.equal(direita.balanced, false);
  assert.equal(direita.heavierSide, 2);
  assert.equal(computeLever(4, 1.5, 3, 2).balanced, true);
});

test("velocidade média: v = Δs/Δt em m/s e km/h (×3,6)", () => {
  const v = computeAverageSpeed(200, 40);
  assert.ok(Math.abs(v.speedMs - 5) < 1e-12);
  assert.ok(Math.abs(v.speedKmh - 18) < 1e-9);
  assert.ok(Math.abs(computeAverageSpeed(500, 50).speedMs - 10) < 1e-12);
  assert.ok(Math.abs(computeAverageSpeed(500, 50).speedKmh - 36) < 1e-9);
  assert.ok(Math.abs(computeAverageSpeed(50, 100).speedMs - 0.5) < 1e-12);
  assert.ok(Math.abs(computeAverageSpeed(50, 100).speedKmh - 1.8) < 1e-9);
});
