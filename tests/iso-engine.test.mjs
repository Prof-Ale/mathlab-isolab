import { test } from "node:test";
import assert from "node:assert/strict";
import { projectPoint, shadeColor, fmt, COS30 } from "../src/iso-engine.js";
import { stepIndexForProgress, STEP_TARGETS } from "../src/player.js";

test("projeção isométrica: eixos a 30°", () => {
  const k = 100, ox = 400, oy = 200;
  const origin = projectPoint(0, 0, 0, k, ox, oy);
  assert.deepEqual(origin, [ox, oy]);
  const x1 = projectPoint(1, 0, 0, k, ox, oy);
  assert.ok(Math.abs(x1[0] - ox - COS30 * k) < 1e-9);
  assert.ok(Math.abs(x1[1] - oy - 0.5 * k) < 1e-9);
  const y1 = projectPoint(0, 1, 0, k, ox, oy);
  assert.ok(Math.abs(y1[0] - ox + COS30 * k) < 1e-9);
  assert.ok(Math.abs(y1[1] - oy - 0.5 * k) < 1e-9);
  const z1 = projectPoint(0, 0, 1, k, ox, oy);
  assert.deepEqual(z1, [ox, oy - k]); // z sobe na vertical
});

test("três tons: topo mais claro que frente, frente mais clara que lado", () => {
  const base = "#2f7fc4";
  const lum = rgb => rgb.match(/\d+/g).reduce((s, v) => s + Number(v), 0);
  assert.ok(lum(shadeColor(base, 34)) > lum(shadeColor(base, -8)));
  assert.ok(lum(shadeColor(base, -8)) > lum(shadeColor(base, -42)));
});

test("formatação pt-BR usa vírgula decimal", () => {
  assert.equal(fmt(125.8), "125,8");
  assert.equal(fmt(101.3), "101,3");
  assert.equal(fmt(2), "2,0");
});

test("player: progresso mapeia para os 4 passos", () => {
  assert.equal(stepIndexForProgress(0), 0);
  assert.equal(stepIndexForProgress(STEP_TARGETS[0]), 0);
  assert.equal(stepIndexForProgress(STEP_TARGETS[1]), 1);
  assert.equal(stepIndexForProgress(STEP_TARGETS[2]), 2);
  assert.equal(stepIndexForProgress(1), 3);
});
