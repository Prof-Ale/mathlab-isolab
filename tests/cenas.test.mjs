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
import { computeEquation, normalizeEquationParams } from "../src/scenes/matematica/equacao.js";
import { computeAffine } from "../src/scenes/matematica/funcao-afim.js";
import { computeSquareSum } from "../src/scenes/matematica/produtos-notaveis.js";
import { computeRuleOfThree } from "../src/scenes/matematica/regra-de-tres.js";
import { computeParallelAngles } from "../src/scenes/matematica/angulos.js";
import { computeSimilarity } from "../src/scenes/matematica/semelhanca.js";
import { computeCircle, PI_APPROX } from "../src/scenes/matematica/circunferencia.js";
import { computeTrig } from "../src/scenes/matematica/trigonometria.js";
import { computeVector } from "../src/scenes/fisica/vetores.js";
import { computeNewton, G as G_NEWTON } from "../src/scenes/fisica/newton-atrito.js";
import { computeIncline, G as G_INCLINE } from "../src/scenes/fisica/plano-inclinado.js";
import { computeMuv, G as G_MUV } from "../src/scenes/fisica/muv-queda-livre.js";
import { computeProjectile, G as G_PROJ } from "../src/scenes/fisica/lancamento-obliquo.js";
import { computeWorkPower } from "../src/scenes/fisica/trabalho-potencia.js";
import { computeMomentum } from "../src/scenes/fisica/quantidade-movimento.js";
import { computeGravityRatio } from "../src/scenes/fisica/gravitacao.js";
import { computePlaneMirror } from "../src/scenes/fisica/espelho-plano.js";
import { computeSphericalMirror } from "../src/scenes/fisica/espelhos-esfericos.js";
import { computeSnell, N_AR } from "../src/scenes/fisica/refracao-snell.js";
import { computeLens } from "../src/scenes/fisica/lentes.js";
import { computeEye } from "../src/scenes/fisica/olho-humano.js";
import { computeDispersion } from "../src/scenes/fisica/dispersao.js";
import { computeShadow } from "../src/scenes/fisica/sombra-penumbra.js";
import { computePinhole } from "../src/scenes/fisica/camara-escura.js";
import { computeCoulomb } from "../src/scenes/fisica/coulomb.js";
import { computeElectricField } from "../src/scenes/fisica/campo-eletrico.js";
import { computePotential } from "../src/scenes/fisica/potencial-ddp.js";
import { computeOhm } from "../src/scenes/fisica/lei-de-ohm.js";
import { computeResistors } from "../src/scenes/fisica/resistores.js";
import { computeConsumption } from "../src/scenes/fisica/potencia-consumo.js";
import { computeCapacitor } from "../src/scenes/fisica/capacitores.js";
import { computeInduction } from "../src/scenes/fisica/inducao.js";
import { computeMean } from "../src/scenes/matematica/media.js";
import { computeStats } from "../src/scenes/matematica/mediana-moda.js";
import { computeProbability } from "../src/scenes/matematica/probabilidade.js";
import { computeCombinatorics } from "../src/scenes/matematica/combinatoria.js";
import { computeSimpleInterest } from "../src/scenes/matematica/juros-simples.js";
import { computeCompoundInterest } from "../src/scenes/matematica/juros-compostos.js";
import { computeExponential } from "../src/scenes/matematica/funcao-exponencial.js";
import { computeLog } from "../src/scenes/matematica/logaritmo.js";
import { computeScales } from "../src/scenes/fisica/escalas-termometricas.js";
import { computeLinearExpansion } from "../src/scenes/fisica/dilatacao-linear.js";
import { computeCalorimetry, WATER_SPECIFIC_HEAT } from "../src/scenes/fisica/calorimetria.js";
import { computeIsothermal } from "../src/scenes/fisica/gases-transformacoes.js";
import { computeWave } from "../src/scenes/fisica/ondas.js";
import { computeDoppler } from "../src/scenes/fisica/efeito-doppler.js";
import { computePhotoelectric } from "../src/scenes/fisica/efeito-fotoeletrico.js";
import { computeHalfLife } from "../src/scenes/fisica/decaimento-meia-vida.js";
import { SCENES, validateManifest, defaultParams } from "../src/scenes/manifest.js";
import { TAB_GROUPS } from "../src/tab-groups.js";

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
  assert.equal(SCENES.length, 60);
  for (const scene of SCENES) {
    const params = defaultParams(scene);
    for (let i = 0; i < 4; i++) {
      const content = scene.stepContent(params, i);
      assert.ok(content.title && content.text && content.formula, `${scene.id} passo ${i}`);
    }
    assert.ok(scene.describe(params).length > 40, `${scene.id} descrição acessível`);
  }
});

test("navegação: todo grupo do manifesto tem aba e nenhuma aba é vazia", () => {
  // Regressão da v0.9.0: Termologia e Ondas e moderna entraram no
  // manifesto sem entrar em TAB_GROUPS e as 8 cenas sumiram da interface.
  const key = (area, group) => `${area} · ${group}`;
  const manifestGroups = new Set(SCENES.map(s => key(s.area, s.group ?? s.area)));
  const tabGroups = new Set(TAB_GROUPS.map(t => key(t.area, t.group)));
  assert.deepEqual([...manifestGroups].filter(g => !tabGroups.has(g)), [],
    "grupo do manifesto sem aba em TAB_GROUPS");
  assert.deepEqual([...tabGroups].filter(g => !manifestGroups.has(g)), [],
    "aba em TAB_GROUPS sem nenhuma cena");
  const reachable = TAB_GROUPS.reduce((n, t) =>
    n + SCENES.filter(s => s.area === t.area && (s.group ?? s.area) === t.group).length, 0);
  assert.equal(reachable, SCENES.length, "toda cena alcançável por alguma aba");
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

test("equação do 1º grau: retirar b dos dois lados e dividir por a", () => {
  assert.deepEqual(computeEquation(2, 3, 11), { afterSubtract: 8, x: 4 });
  assert.deepEqual(computeEquation(3, 0, 12), { afterSubtract: 12, x: 4 });
  assert.ok(Math.abs(computeEquation(4, 2, 11).x - 2.25) < 1e-12);
  // Normalização mantém x ≥ 1 elevando c quando necessário.
  assert.equal(normalizeEquationParams({ a: 4, b: 9, c: 5 }).c, 13);
  assert.ok(computeEquation(4, 9, 13).x >= 1);
});

test("função afim: f(x) = mx + b, raiz e tendência", () => {
  assert.equal(computeAffine(2, 1, 3).y, 7);
  assert.equal(computeAffine(2, -4, 0).root, 2);
  assert.equal(computeAffine(1, 1, 2).y, 3);
  assert.equal(computeAffine(-1, 3, 3).root, 3);
  assert.equal(computeAffine(0, 5, 2).root, null);
  assert.equal(computeAffine(0, 5, 2).y, 5);
  assert.equal(computeAffine(2, 0, 0).trend, "crescente");
  assert.equal(computeAffine(-2, 0, 0).trend, "decrescente");
  assert.equal(computeAffine(0, 0, 0).trend, "constante");
});

test("produtos notáveis: (a+b)² = a² + 2ab + b² como áreas", () => {
  assert.deepEqual(computeSquareSum(3, 2),
    { side: 5, a2: 9, ab2: 12, b2: 4, total: 25 });
  const q = computeSquareSum(5, 4);
  assert.equal(q.total, 81);
  assert.equal(q.a2 + q.ab2 + q.b2, q.total);
  assert.equal(computeSquareSum(2, 1).total, 9);
});

test("regra de três: direta b·c/a e inversa a·b/c", () => {
  assert.equal(computeRuleOfThree(4, 6, 8).x, 12);
  assert.equal(computeRuleOfThree(4, 6, 8, true).x, 3);
  assert.equal(computeRuleOfThree(2, 10, 5).x, 25);
  assert.equal(computeRuleOfThree(6, 4, 8, true).x, 3);
  assert.ok(Math.abs(computeRuleOfThree(3, 7, 5).x - 35 / 3) < 1e-12);
});

test("ângulos e paralelas: só dois valores, θ e 180° − θ", () => {
  assert.deepEqual(computeParallelAngles(60),
    { theta: 60, supplement: 120, corresponding: 60, alternate: 60, vertical: 60 });
  assert.equal(computeParallelAngles(90).supplement, 90);
  assert.equal(computeParallelAngles(150).supplement, 30);
  assert.equal(computeParallelAngles(35).theta + computeParallelAngles(35).supplement, 180);
});

test("semelhança: lados e perímetro ×k, área ×k²", () => {
  const s = computeSimilarity(4, 3, 2);
  assert.equal(s.hyp, 5);
  assert.equal(s.perimeter, 12);
  assert.equal(s.scaledBase, 8);
  assert.equal(s.scaledHeight, 6);
  assert.equal(s.scaledHyp, 10);
  assert.equal(s.scaledPerimeter, 24);
  assert.equal(s.area, 6);
  assert.equal(s.scaledArea, 24);
  const meio = computeSimilarity(6, 4, 0.5);
  assert.ok(Math.abs(meio.scaledPerimeter - meio.perimeter * 0.5) < 1e-12);
  assert.ok(Math.abs(meio.scaledArea - meio.area * 0.25) < 1e-12);
});

test("circunferência e círculo: C = 2πr e A = πr² com π ≈ 3,14", () => {
  assert.equal(PI_APPROX, 3.14);
  const c = computeCircle(5);
  assert.equal(c.diameter, 10);
  assert.ok(Math.abs(c.circumference - 31.4) < 1e-9);
  assert.ok(Math.abs(c.area - 78.5) < 1e-9);
  assert.ok(Math.abs(computeCircle(1).circumference - 6.28) < 1e-9);
  assert.ok(Math.abs(computeCircle(10).area - 314) < 1e-9);
});

test("trigonometria: sen/cos/tg como razões no triângulo retângulo", () => {
  const t30 = computeTrig(30, 10);
  assert.ok(Math.abs(t30.sine - 0.5) < 1e-12);
  assert.ok(Math.abs(t30.opposite - 5) < 1e-9);
  assert.ok(Math.abs(t30.cosine - Math.sqrt(3) / 2) < 1e-12);
  assert.ok(Math.abs(t30.tangent - 1 / Math.sqrt(3)) < 1e-12);
  const t45 = computeTrig(45, 10);
  assert.ok(Math.abs(t45.sine - t45.cosine) < 1e-12);
  assert.ok(Math.abs(t45.tangent - 1) < 1e-12);
  assert.ok(Math.abs(computeTrig(60, 8).cosine - 0.5) < 1e-12);
  // Pitágoras nos catetos calculados.
  assert.ok(Math.abs(t30.opposite ** 2 + t30.adjacent ** 2 - 100) < 1e-9);
});

test("vetores: Fx = F·cosθ e Fy = F·senθ (10 N a 60° → Fx = 5,0 N)", () => {
  const v = computeVector(10, 60);
  assert.ok(Math.abs(v.fx - 5) < 1e-9);
  assert.ok(Math.abs(v.fy - 8.6602540378) < 1e-9);
  assert.ok(Math.abs(v.magnitude - 10) < 1e-12);
  assert.ok(Math.abs(computeVector(10, 0).fy) < 1e-12);
  assert.ok(Math.abs(computeVector(10, 90).fx) < 1e-9);
  assert.ok(Math.abs(computeVector(20, 45).fx - computeVector(20, 45).fy) < 1e-12);
  // Recompor: √(Fx² + Fy²) = F para qualquer ângulo.
  for (const a of [0, 15, 30, 45, 60, 75, 90]) {
    const c = computeVector(14, a);
    assert.ok(Math.abs(Math.hypot(c.fx, c.fy) - 14) < 1e-9, `θ=${a}`);
  }
});

test("Newton e atrito: parado se F ≤ μN; senão a = (F − μN)/m", () => {
  assert.equal(G_NEWTON, 9.8);
  const anda = computeNewton(5, 40, 0.4);
  assert.ok(Math.abs(anda.weightN - 49) < 1e-9);
  assert.ok(Math.abs(anda.normalN - 49) < 1e-9);
  assert.ok(Math.abs(anda.frictionMaxN - 19.6) < 1e-9);
  assert.ok(Math.abs(anda.netN - 20.4) < 1e-9);
  assert.ok(Math.abs(anda.accelMs2 - 4.08) < 1e-9);
  assert.equal(anda.moving, true);
  const parado = computeNewton(5, 10, 0.4);
  assert.equal(parado.moving, false);
  assert.ok(Math.abs(parado.frictionN - 10) < 1e-9);
  assert.equal(parado.netN, 0);
  assert.equal(parado.accelMs2, 0);
  // No limite exato F = μN continua parado; sem atrito, a = F/m.
  assert.equal(computeNewton(5, 19.6, 0.4).moving, false);
  assert.ok(Math.abs(computeNewton(2, 10, 0).accelMs2 - 5) < 1e-12);
});

test("plano inclinado sem atrito: a = g·senθ (θ=30° → 4,9 m/s²)", () => {
  assert.equal(G_INCLINE, 9.8);
  const p = computeIncline(4, 30);
  assert.ok(Math.abs(p.weightN - 39.2) < 1e-9);
  assert.ok(Math.abs(p.parallelN - 19.6) < 1e-9);
  assert.ok(Math.abs(p.perpendicularN - 39.2 * Math.cos(Math.PI / 6)) < 1e-9);
  assert.ok(Math.abs(p.normalN - p.perpendicularN) < 1e-12);
  assert.ok(Math.abs(p.accelMs2 - 4.9) < 1e-9);
  // Aceleração independe da massa; componentes recompõem o peso.
  assert.ok(Math.abs(computeIncline(10, 30).accelMs2 - 4.9) < 1e-9);
  assert.ok(Math.abs(Math.hypot(p.parallelN, p.perpendicularN) - 39.2) < 1e-9);
});

test("MUV e queda livre: v = v0 + at, Δs = v0·t + at²/2", () => {
  assert.equal(G_MUV, 9.8);
  const queda = computeMuv(0, 9.8, 3);
  assert.ok(Math.abs(queda.speedMs - 29.4) < 1e-9);
  assert.ok(Math.abs(queda.displacementM - 44.1) < 1e-9);
  const comV0 = computeMuv(5, 2, 4);
  assert.ok(Math.abs(comV0.speedMs - 13) < 1e-12);
  assert.ok(Math.abs(comV0.displacementM - 36) < 1e-12);
  // Sem aceleração, volta ao movimento uniforme.
  assert.ok(Math.abs(computeMuv(7, 0, 3).displacementM - 21) < 1e-12);
});

test("lançamento oblíquo: R = v0²·sen(2θ)/g, H = vy²/(2g), T = 2vy/g", () => {
  assert.equal(G_PROJ, 9.8);
  const l = computeProjectile(20, 45);
  assert.ok(Math.abs(l.rangeM - 400 / 9.8) < 1e-9);
  assert.ok(Math.abs(l.rangeM - 40.8) < 0.05);
  assert.ok(Math.abs(l.maxHeightM - 10.2) < 0.05);
  assert.ok(Math.abs(l.flightTimeS - 2.9) < 0.05);
  assert.ok(Math.abs(l.vx - l.vy) < 1e-12);
  // Ângulos complementares têm o mesmo alcance; 45° é o máximo.
  assert.ok(Math.abs(computeProjectile(20, 30).rangeM -
    computeProjectile(20, 60).rangeM) < 1e-9);
  assert.ok(computeProjectile(20, 45).rangeM > computeProjectile(20, 30).rangeM);
});

test("trabalho e potência: τ = F·d e P = τ/t (50 N × 4 m = 200 J)", () => {
  assert.deepEqual(computeWorkPower(50, 4, 5), { workJ: 200, powerW: 40 });
  assert.deepEqual(computeWorkPower(100, 10, 1), { workJ: 1000, powerW: 1000 });
  // Mesmo trabalho em metade do tempo: potência dobra.
  assert.equal(computeWorkPower(50, 4, 2.5).powerW, 80);
  assert.ok(Math.abs(computeWorkPower(10, 1, 20).powerW - 0.5) < 1e-12);
});

test("quantidade de movimento: Q conservado na colisão inelástica", () => {
  const c = computeMomentum(2, 6, 4, 0);
  assert.equal(c.q1, 12);
  assert.equal(c.q2, 0);
  assert.equal(c.qTotal, 12);
  assert.equal(c.finalSpeedMs, 2);
  // Q depois = (m1+m2)·v' = Q antes, também com os dois em movimento.
  const dois = computeMomentum(3, 8, 1, 4);
  assert.equal(dois.qTotal, 28);
  assert.equal(dois.finalSpeedMs, 7);
  assert.ok(Math.abs((3 + 1) * dois.finalSpeedMs - dois.qTotal) < 1e-12);
});

test("gravitação: F ∝ 1/r² em razões relativas (dobrar r → F/4)", () => {
  assert.equal(computeGravityRatio(1).forceRatio, 1);
  assert.equal(computeGravityRatio(2).forceRatio, 0.25);
  assert.ok(Math.abs(computeGravityRatio(3).forceRatio - 1 / 9) < 1e-12);
  assert.ok(Math.abs(computeGravityRatio(4).forceRatio - 1 / 16) < 1e-12);
  assert.equal(computeGravityRatio(2).distanceRatio, 2);
});

test("espelho plano: i = r, imagem simétrica, mesmo tamanho, virtual", () => {
  const m = computePlaneMirror(10, 30);
  assert.equal(m.imageDistanceCm, 10);
  assert.equal(m.incidenceDeg, 30);
  assert.equal(m.reflectionDeg, 30);
  assert.equal(m.magnification, 1);
  assert.equal(m.isVirtual, true);
  assert.equal(computePlaneMirror(7, 0).reflectionDeg, 0);
});

test("espelhos esféricos: Gauss 1/f = 1/p + 1/p' (p = 2f → p' = 2f, A = −1)", () => {
  const centro = computeSphericalMirror(10, 20, 0);
  assert.ok(Math.abs(centro.pPrimeCm - 20) < 1e-9);
  assert.ok(Math.abs(centro.magnification + 1) < 1e-9);
  const longe = computeSphericalMirror(10, 30, 0);
  assert.ok(Math.abs(longe.pPrimeCm - 15) < 1e-9);
  assert.ok(Math.abs(longe.magnification + 0.5) < 1e-9);
  // Objeto dentro do foco do côncavo: imagem virtual, direita, maior.
  const lupa = computeSphericalMirror(10, 5, 0);
  assert.ok(Math.abs(lupa.pPrimeCm + 10) < 1e-9);
  assert.ok(Math.abs(lupa.magnification - 2) < 1e-9);
  // No foco: imagem no infinito, sinalizada sem quebrar.
  assert.equal(computeSphericalMirror(10, 10, 0).atInfinity, true);
  // Convexo (f < 0): sempre virtual, direita e menor.
  const convexo = computeSphericalMirror(10, 20, 1);
  assert.ok(Math.abs(convexo.pPrimeCm + 20 / 3) < 1e-9);
  assert.ok(Math.abs(convexo.magnification - 1 / 3) < 1e-9);
});

test("refração: Snell n1·senθ1 = n2·senθ2 (ar→água, 30° → ≈22,1°)", () => {
  assert.equal(N_AR, 1.0);
  const s = computeSnell(30, 1.33);
  assert.ok(Math.abs(s.theta2Deg - 22.1) < 0.05);
  assert.ok(Math.abs(Math.sin((s.theta2Deg * Math.PI) / 180) - 0.5 / 1.33) < 1e-9);
  assert.ok(Math.abs(s.speedRatio - 1 / 1.33) < 1e-9);
  // Ângulo limite água→ar e incidência normal sem desvio.
  assert.ok(Math.abs(s.criticalAngleDeg - 48.8) < 0.05);
  assert.ok(Math.abs(computeSnell(0, 1.33).theta2Deg) < 1e-12);
  // Meio mais refringente aproxima mais da normal.
  assert.ok(computeSnell(30, 1.6).theta2Deg < s.theta2Deg);
});

test("lentes: Gauss (f=10, p=30 → p'=15, A=−0,5); divergente virtual menor", () => {
  const conv = computeLens(10, 30, 0);
  assert.ok(Math.abs(conv.pPrime - 15) < 1e-9);
  assert.ok(Math.abs(conv.magnification + 0.5) < 1e-9);
  assert.equal(conv.real, true);
  assert.equal(conv.inverted, true);
  const div = computeLens(10, 30, 1);
  assert.ok(Math.abs(div.pPrime + 7.5) < 1e-9);
  assert.ok(Math.abs(div.magnification - 0.25) < 1e-9);
  assert.equal(div.real, false);
  // Objeto no foco da convergente: imagem no infinito sinalizada.
  assert.equal(computeLens(10, 10, 0).atFocus, true);
});

test("olho humano: foco antes/na/depois da retina e lente corretiva", () => {
  assert.equal(computeEye(0, 0).focusOffset, 0);
  assert.equal(computeEye(1, 0).focusOffset, -1); // miopia: antes
  assert.equal(computeEye(2, 0).focusOffset, 1); // hipermetropia: depois
  assert.equal(computeEye(1, 1).focusOffset, 0);
  assert.equal(computeEye(1, 1).lens, "divergente");
  assert.equal(computeEye(2, 1).focusOffset, 0);
  assert.equal(computeEye(2, 1).lens, "convergente");
});

test("dispersão: espectro ordenado, violeta desvia mais que o vermelho", () => {
  const cores = computeDispersion();
  assert.equal(cores.length, 7);
  assert.equal(cores[0].color, "vermelho");
  assert.equal(cores[6].color, "violeta");
  for (let i = 1; i < cores.length; i++)
    assert.ok(cores[i].deviationRank > cores[i - 1].deviationRank);
});

test("sombra e penumbra: semelhança de triângulos (fonte extensa)", () => {
  const s = computeShadow(12, 20, 40, 40);
  assert.equal(s.umbraCm, 28);
  assert.equal(s.totalCm, 52);
  assert.equal(s.penumbraEachCm, 12);
  // Fonte grande e objeto pequeno: a umbra some, sobra penumbra.
  const semUmbra = computeShadow(40, 10, 40, 80);
  assert.equal(semUmbra.umbraCm, 0);
  assert.equal(semUmbra.totalCm, 110);
  // Fonte pontual (S→0): sombra e total coincidem (sem penumbra).
  const pontual = computeShadow(0, 20, 40, 40);
  assert.equal(pontual.umbraCm, pontual.totalCm);
});

test("câmara escura: i/o = p'/p, imagem invertida (razão 1/2 → i = 10 cm)", () => {
  const c = computePinhole(20, 40, 20);
  assert.equal(c.imageCm, 10);
  assert.equal(c.ratio, 0.5);
  assert.equal(c.magnification, -0.5);
  assert.equal(c.inverted, true);
  assert.equal(computePinhole(10, 20, 40).imageCm, 20);
});

test("coulomb: F = k|q1q2|/d², k0=9×10⁹, μC→C (3 e −2 μC a 0,3 m → 0,6 N)", () => {
  const c = computeCoulomb(3, -2, 0.3);
  assert.ok(Math.abs(c.forceN - 0.6) < 1e-12);
  assert.equal(c.attractive, true);
  assert.ok(Math.abs(c.forceAtDoubleN - 0.15) < 1e-12); // dobrar d → F/4
  assert.equal(computeCoulomb(2, 2, 0.5).repulsive, true);
  assert.equal(computeCoulomb(0, 5, 0.5).forceN, 0);
  // 1 μC × 1 μC a 1 m → 9×10⁻³ N.
  assert.ok(Math.abs(computeCoulomb(1, 1, 1).forceN - 9e-3) < 1e-15);
});

test("campo elétrico: E = kQ/d² e F = qE (4 μC a 0,2 m → 9,0×10⁵ N/C)", () => {
  const e = computeElectricField(4, 0.2, 1);
  assert.ok(Math.abs(e.fieldNC - 9e5) < 1e-6);
  assert.ok(Math.abs(e.forceN - 0.9) < 1e-12);
  assert.equal(e.fieldOutward, true);
  assert.ok(Math.abs(e.fieldAtDoubleNC - 2.25e5) < 1e-6); // E/4
  const neg = computeElectricField(-4, 0.2, 1);
  assert.equal(neg.fieldInward, true);
  assert.equal(neg.forceInward, true);
  // Prova neutra: E existe, F = 0.
  const neutra = computeElectricField(4, 0.2, 0);
  assert.ok(neutra.fieldNC > 0);
  assert.equal(neutra.forceN, 0);
});

test("potencial e DDP: V = kQ/d, τ = q(VA−VB) (180 kV → 90 kV, τ=+0,09 J)", () => {
  const v = computePotential(4, 0.2, 0.4, 1);
  assert.ok(Math.abs(v.vA - 180000) < 1e-6);
  assert.ok(Math.abs(v.vB - 90000) < 1e-6);
  assert.ok(Math.abs(v.deltaV + 90000) < 1e-6);
  assert.ok(Math.abs(v.workJ - 0.09) < 1e-12);
  // Sinais trocados: mesmo trabalho do campo de A para B.
  const inv = computePotential(-4, 0.2, 0.4, -1);
  assert.ok(Math.abs(inv.vA + 180000) < 1e-6);
  assert.ok(Math.abs(inv.workJ - 0.09) < 1e-12);
});

test("lei de Ohm: i = U/R (12 V / 6 Ω = 2 A, P = 24 W)", () => {
  const o = computeOhm(12, 6);
  assert.equal(o.i, 2);
  assert.equal(o.powerW, 24);
  assert.equal(computeOhm(24, 6).i, 4); // dobrar U dobra i
  assert.equal(computeOhm(12, 12).i, 1); // dobrar R divide i
  assert.equal(computeOhm(0, 6).i, 0);
});

test("resistores: série Req=9 Ω; paralelo Req=2 Ω (6 Ω e 3 Ω, U=18 V)", () => {
  const serie = computeResistors(6, 3, 18, 0);
  assert.equal(serie.req, 9);
  assert.equal(serie.iTotal, 2);
  assert.equal(serie.i1, serie.i2);
  assert.equal(serie.u1, 12);
  assert.equal(serie.u2, 6);
  const paralelo = computeResistors(6, 3, 18, 1);
  assert.equal(paralelo.req, 2);
  assert.equal(paralelo.iTotal, 9);
  assert.equal(paralelo.i1, 3);
  assert.equal(paralelo.i2, 6);
  assert.equal(paralelo.u1, paralelo.u2);
});

test("potência e consumo: E = P·t em kWh (100 W × 5 h/dia × 30 dias = 15 kWh)", () => {
  const c = computeConsumption(100, 5, 30);
  assert.equal(c.powerKw, 0.1);
  assert.equal(c.totalHours, 150);
  assert.equal(c.energyKwh, 15);
  assert.equal(computeConsumption(5500, 1, 30).energyKwh, 165);
  assert.equal(computeConsumption(100, 2.5, 30).energyKwh, 7.5);
});

test("capacitores: Q = C·U e E = C·U²/2 (10 μF, 12 V → 120 μC, 0,72 mJ)", () => {
  const c = computeCapacitor(10, 12);
  assert.equal(c.chargeMicroC, 120);
  assert.ok(Math.abs(c.energyMilliJ - 0.72) < 1e-12);
  assert.equal(computeCapacitor(10, 24).chargeMicroC, 240);
  assert.ok(Math.abs(computeCapacitor(10, 24).energyMilliJ - 2.88) < 1e-12);
});

test("indução: ε = ΔΦ/Δt (50 mWb / 0,1 s = 0,5 V) e Lenz inverte o sentido", () => {
  const entrando = computeInduction(50, 0.1, 0);
  assert.ok(Math.abs(entrando.emfV - 0.5) < 1e-12);
  const saindo = computeInduction(50, 0.1, 1);
  assert.ok(Math.abs(saindo.emfV - 0.5) < 1e-12);
  assert.equal(entrando.currentSign, -saindo.currentSign);
  assert.ok(Math.abs(computeInduction(50, 0.05, 0).emfV - 1) < 1e-12);
});

test("média aritmética: soma ÷ n (4, 6, 8, 10 → média 7)", () => {
  assert.deepEqual(computeMean([4, 6, 8, 10]), { sum: 28, n: 4, mean: 7 });
  assert.equal(computeMean([5, 5, 5]).mean, 5);
  assert.equal(computeMean([0, 0, 1, 0]).mean, 0.25);
});

test("mediana, moda e amplitude (2,4,4,6,8,10 → 5, [4], 8)", () => {
  const e = computeStats([10, 2, 6, 4, 8, 4]); // entrada fora de ordem
  assert.deepEqual(e.sorted, [2, 4, 4, 6, 8, 10]);
  assert.equal(e.median, 5); // n par: média dos dois centrais (4 e 6)
  assert.deepEqual(e.modes, [4]);
  assert.equal(e.amplitude, 8);
  assert.equal(e.min, 2);
  assert.equal(e.max, 10);
  assert.deepEqual(computeStats([1, 2, 3]).modes, []); // amodal
  assert.equal(computeStats([1, 2, 9]).median, 2); // n ímpar: valor central
});

test("probabilidade: favoráveis/possíveis (par no dado = 3/6 = 50%)", () => {
  const p = computeProbability(3, 6);
  assert.equal(p.p, 0.5);
  assert.equal(p.percent, 50);
  assert.equal(p.complement, 0.5);
  assert.deepEqual(p.simplified, { num: 1, den: 2 });
  assert.equal(computeProbability(0, 6).p, 0);
  assert.equal(computeProbability(6, 6).complement, 0);
  assert.deepEqual(computeProbability(2, 4).simplified, { num: 1, den: 2 });
});

test("combinatória: C(5,2) = 10 e A(5,2) = 20 (A = C × p!)", () => {
  const c = computeCombinatorics(5, 2);
  assert.equal(c.combination, 10);
  assert.equal(c.arrangement, 20);
  assert.equal(c.factorialN, 120);
  assert.equal(computeCombinatorics(5, 1).combination, 5);
  assert.equal(computeCombinatorics(5, 1).arrangement, 5); // p=1: ordem não muda
  assert.equal(computeCombinatorics(4, 4).combination, 1);
  assert.equal(computeCombinatorics(4, 4).arrangement, 24);
});

test("juros simples: J = C·i·t (R$ 1.000 a 2%/mês × 6 → J = R$ 120)", () => {
  const j = computeSimpleInterest(1000, 2, 6);
  assert.equal(j.interest, 120);
  assert.equal(j.amount, 1120);
  assert.equal(j.monthly, 20);
  assert.equal(computeSimpleInterest(1000, 0, 6).interest, 0);
});

test("juros compostos: M = C(1+i)^t (R$ 1.000 a 10% × 2 → R$ 1.210)", () => {
  const j = computeCompoundInterest(1000, 10, 2);
  assert.equal(j.amount, 1210);
  assert.equal(j.interest, 210);
  assert.equal(j.simpleAmount, 1200);
  assert.equal(j.difference, 10);
  // No 1º período composto e simples empatam.
  assert.equal(computeCompoundInterest(1000, 10, 1).difference, 0);
});

test("função exponencial: y = a·b^x (2³ = 8; base < 1 decai)", () => {
  assert.deepEqual(computeExponential(1, 2, 3), { y: 8, trend: "crescente" });
  assert.deepEqual(computeExponential(1, 0.5, 2), { y: 0.25, trend: "decrescente" });
  assert.equal(computeExponential(2, 1, 4).trend, "constante");
  assert.equal(computeExponential(3, 2, 0).y, 3); // b⁰ = 1, sobra o a
});

test("logaritmo: log_b(y) = x ⟺ b^x = y (log₁₀1000 = 3, log₂8 = 3)", () => {
  assert.equal(computeLog(10, 1000).log, 3);
  assert.equal(computeLog(2, 8).log, 3);
  assert.ok(Math.abs(computeLog(10, 1000).check - 1000) < 1e-9);
  assert.equal(computeLog(10, 1).log, 0);
  assert.ok(Math.abs(computeLog(2, 100).log - 6.643856) < 1e-6);
});

test("escalas termométricas: TF = 1,8·TC + 32, TK = TC + 273 (25 °C = 77 °F = 298 K)", () => {
  assert.deepEqual(computeScales(25), { tc: 25, tf: 77, tk: 298 });
  assert.deepEqual(computeScales(0), { tc: 0, tf: 32, tk: 273 }); // gelo
  assert.deepEqual(computeScales(100), { tc: 100, tf: 212, tk: 373 }); // vapor
  assert.equal(computeScales(-273).tk, 0); // zero absoluto (aprox. escolar)
  assert.equal(computeScales(-40).tf, -40); // °C e °F coincidem
});

test("dilatação linear: ΔL = L0·α·ΔT (10 m de aço, ΔT = 50 °C → 6 mm)", () => {
  const d = computeLinearExpansion({ l0: 10, alpha: 12, deltaT: 50 });
  assert.ok(Math.abs(d.deltaL - 0.006) < 1e-12);
  assert.ok(Math.abs(d.deltaLMm - 6) < 1e-9);
  assert.equal(computeLinearExpansion({ l0: 10, alpha: 12, deltaT: 0 }).deltaLMm, 0);
  // Dobrar L0 dobra ΔL.
  assert.ok(Math.abs(computeLinearExpansion({ l0: 20, alpha: 12, deltaT: 50 }).deltaLMm - 12) < 1e-9);
});

test("calorimetria: Q = m·c·ΔT (0,5 kg de água, ΔT = 20 °C → 42 kJ)", () => {
  assert.equal(WATER_SPECIFIC_HEAT, 4200);
  assert.deepEqual(computeCalorimetry({ m: 0.5, c: 4200, deltaT: 20 }), { q: 42000, qKJ: 42 });
  assert.equal(computeCalorimetry({ m: 1, c: 4200, deltaT: 1 }).q, 4200);
  assert.equal(computeCalorimetry({ m: 2, c: 4200, deltaT: 0 }).q, 0);
});

test("gases: isotérmica P1·V1 = P2·V2 (2 atm × 3 L → 1 atm × 6 L)", () => {
  assert.equal(computeIsothermal({ p1: 2, v1: 3, p2: 1 }).v2, 6);
  assert.equal(computeIsothermal({ p1: 1, v1: 6, p2: 3 }).v2, 2); // comprimir
  assert.equal(computeIsothermal({ p1: 2, v1: 3, p2: 2 }).v2, 3); // sem mudança
});

test("ondas: v = λ·f e T = 1/f (λ = 2 m, f = 5 Hz → v = 10 m/s, T = 0,2 s)", () => {
  assert.deepEqual(computeWave({ lambda: 2, f: 5 }), { v: 10, period: 0.2 });
  assert.equal(computeWave({ lambda: 0.5, f: 340 }).v, 170);
  assert.equal(computeWave({ lambda: 3, f: 1 }).period, 1);
});

test("efeito Doppler: f' = f·v/(v ∓ vf), observador parado (306 Hz, v = 340, vf = 34)", () => {
  const d = computeDoppler({ f: 306, v: 340, vf: 34 });
  assert.equal(d.fApproach, 340); // aproximação: sobe
  assert.ok(Math.abs(d.fRecede - 278.18) < 0.01); // afastamento: desce
  const parado = computeDoppler({ f: 440, v: 340, vf: 0 });
  assert.equal(parado.fApproach, 440);
  assert.equal(parado.fRecede, 440);
});

test("efeito fotoelétrico: Ec,máx = h·f − φ, corte f0 = φ/h (h ≈ 4,14×10⁻¹⁵ eV·s)", () => {
  const e = computePhotoelectric({ f: 10, phi: 2.07 }); // f em ×10¹⁴ Hz
  assert.ok(Math.abs(e.ePhoton - 4.14) < 1e-9);
  assert.ok(Math.abs(e.ecMax - 2.07) < 1e-9);
  assert.ok(Math.abs(e.fCutoff - 5) < 1e-9);
  // Abaixo do corte não ejeta, por maior que seja a intensidade.
  assert.equal(computePhotoelectric({ f: 4, phi: 2.07 }).ecMax, 0);
  assert.equal(computePhotoelectric({ f: 5, phi: 2.07 }).ecMax, 0); // no corte, Ec = 0
});

test("decaimento: N = N0·(1/2)^(t/T) (80 g → 10 g após 3 meias-vidas)", () => {
  assert.deepEqual(computeHalfLife({ n0: 80, t: 3, halfLife: 1 }), { n: 10, halfLives: 3 });
  assert.equal(computeHalfLife({ n0: 80, t: 0, halfLife: 1 }).n, 80);
  assert.equal(computeHalfLife({ n0: 80, t: 1, halfLife: 1 }).n, 40);
  assert.equal(computeHalfLife({ n0: 100, t: 10, halfLife: 5 }).n, 25); // t/T = 2
});
