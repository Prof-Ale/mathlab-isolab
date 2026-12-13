// Manifesto de cenas do MathLab IsoLab.
// Assunto novo = novo módulo de cena + uma entrada aqui. O motor e o
// player não mudam. Veja docs/autoria-cenas.md.
import { volumeScene } from "./matematica/volume.js";
import { fractionsScene } from "./matematica/fracoes.js";
import { areaPerimeterScene } from "./matematica/area-perimetro.js";
import { pythagorasScene } from "./matematica/pitagoras.js";
import { percentScene } from "./matematica/porcentagem.js";
import { powerScene } from "./matematica/potenciacao.js";
import { equationScene } from "./matematica/equacao.js";
import { affineScene } from "./matematica/funcao-afim.js";
import { notableProductScene } from "./matematica/produtos-notaveis.js";
import { ruleOfThreeScene } from "./matematica/regra-de-tres.js";
import { anglesScene } from "./matematica/angulos.js";
import { similarityScene } from "./matematica/semelhanca.js";
import { circleScene } from "./matematica/circunferencia.js";
import { trigScene } from "./matematica/trigonometria.js";
import { meanScene } from "./matematica/media.js";
import { medianModeScene } from "./matematica/mediana-moda.js";
import { probabilityScene } from "./matematica/probabilidade.js";
import { combinatoricsScene } from "./matematica/combinatoria.js";
import { simpleInterestScene } from "./matematica/juros-simples.js";
import { compoundInterestScene } from "./matematica/juros-compostos.js";
import { exponentialScene } from "./matematica/funcao-exponencial.js";
import { logarithmScene } from "./matematica/logaritmo.js";
import { pressureScene } from "./fisica/pressao.js";
import { energyScene } from "./fisica/energia.js";
import { densityScene } from "./fisica/densidade.js";
import { buoyancyScene } from "./fisica/empuxo.js";
import { leverScene } from "./fisica/alavanca.js";
import { velocityScene } from "./fisica/velocidade.js";
import { vectorScene } from "./fisica/vetores.js";
import { newtonFrictionScene } from "./fisica/newton-atrito.js";
import { inclineScene } from "./fisica/plano-inclinado.js";
import { muvScene } from "./fisica/muv-queda-livre.js";
import { projectileScene } from "./fisica/lancamento-obliquo.js";
import { workPowerScene } from "./fisica/trabalho-potencia.js";
import { momentumScene } from "./fisica/quantidade-movimento.js";
import { gravityScene } from "./fisica/gravitacao.js";
import { planeMirrorScene } from "./fisica/espelho-plano.js";
import { sphericalMirrorScene } from "./fisica/espelhos-esfericos.js";
import { snellScene } from "./fisica/refracao-snell.js";
import { lensScene } from "./fisica/lentes.js";
import { eyeScene } from "./fisica/olho-humano.js";
import { dispersionScene } from "./fisica/dispersao.js";
import { shadowScene } from "./fisica/sombra-penumbra.js";
import { pinholeScene } from "./fisica/camara-escura.js";
import { coulombScene } from "./fisica/coulomb.js";
import { electricFieldScene } from "./fisica/campo-eletrico.js";
import { potentialScene } from "./fisica/potencial-ddp.js";
import { ohmScene } from "./fisica/lei-de-ohm.js";
import { resistorsScene } from "./fisica/resistores.js";
import { consumptionScene } from "./fisica/potencia-consumo.js";
import { capacitorScene } from "./fisica/capacitores.js";
import { inductionScene } from "./fisica/inducao.js";
import { thermometricScalesScene } from "./fisica/escalas-termometricas.js";
import { linearExpansionScene } from "./fisica/dilatacao-linear.js";
import { calorimetryScene } from "./fisica/calorimetria.js";
import { gasTransformationsScene } from "./fisica/gases-transformacoes.js";
import { wavesScene } from "./fisica/ondas.js";
import { dopplerScene } from "./fisica/efeito-doppler.js";
import { photoelectricScene } from "./fisica/efeito-fotoeletrico.js";
import { halfLifeScene } from "./fisica/decaimento-meia-vida.js";

export const CONTRACT = "mathlab.iso/1";

// Ordem de exibição: por subárea (campo group de cada cena) —
// Matemática · Números, Álgebra, Geometria, Estatística e probabilidade
// e Financeira e funções; Física · Mecânica e
// Fluidos e energia, Óptica, Eletricidade, Termologia e
// Ondas e moderna. Veja docs/roteiro-lotes.md.
export const SCENES = [
  fractionsScene, percentScene, powerScene,
  equationScene, affineScene, notableProductScene, ruleOfThreeScene,
  volumeScene, areaPerimeterScene, pythagorasScene, anglesScene,
  similarityScene, circleScene, trigScene,
  meanScene, medianModeScene, probabilityScene, combinatoricsScene,
  simpleInterestScene, compoundInterestScene, exponentialScene, logarithmScene,
  velocityScene, vectorScene, newtonFrictionScene, inclineScene,
  muvScene, projectileScene, workPowerScene, momentumScene,
  gravityScene, leverScene,
  pressureScene, energyScene, densityScene, buoyancyScene,
  planeMirrorScene, sphericalMirrorScene, snellScene, lensScene,
  eyeScene, dispersionScene, shadowScene, pinholeScene,
  coulombScene, electricFieldScene, potentialScene, ohmScene,
  resistorsScene, consumptionScene, capacitorScene, inductionScene,
  thermometricScalesScene, linearExpansionScene, calorimetryScene,
  gasTransformationsScene,
  wavesScene, dopplerScene, photoelectricScene, halfLifeScene,
];

/** Valida uma definição de cena contra o contrato mathlab.iso/1.
 *  Retorna lista de erros (vazia = válida). Usado nos testes e pode ser
 *  usado por ferramentas de autoria. */
export function validateScene(scene) {
  const errors = [];
  if (!scene || typeof scene !== "object") return ["cena não é um objeto"];
  if (scene.contract !== CONTRACT) errors.push(`contract deve ser "${CONTRACT}"`);
  for (const field of ["id", "area", "group", "subject", "title", "subtitle"])
    if (typeof scene[field] !== "string" || !scene[field]) errors.push(`campo "${field}" ausente`);
  if (!Array.isArray(scene.parameters) || scene.parameters.length === 0)
    errors.push("parameters deve ser uma lista não vazia");
  else for (const p of scene.parameters) {
    if (!p.id || !p.label || !p.unit) errors.push(`parâmetro sem id/label/unit: ${JSON.stringify(p)}`);
    if (!(p.min < p.max)) errors.push(`parâmetro ${p.id}: min deve ser menor que max`);
    if (!(p.step > 0)) errors.push(`parâmetro ${p.id}: step deve ser positivo`);
    if (p.default < p.min || p.default > p.max)
      errors.push(`parâmetro ${p.id}: default fora da faixa [min, max]`);
  }
  if (!Array.isArray(scene.steps) || scene.steps.length !== 4)
    errors.push("steps deve ter exatamente 4 passos");
  else {
    const ids = new Set(scene.steps.map(s => s.id));
    if (ids.size !== scene.steps.length) errors.push("ids de passos duplicados");
    for (const s of scene.steps) if (!s.title) errors.push(`passo ${s.id} sem título`);
  }
  for (const fn of ["stepContent", "describe", "draw"])
    if (typeof scene[fn] !== "function") errors.push(`função "${fn}" ausente`);
  return errors;
}

export function validateManifest(scenes = SCENES) {
  const errors = [];
  const ids = new Set();
  for (const scene of scenes) {
    errors.push(...validateScene(scene).map(e => `${scene?.id ?? "?"}: ${e}`));
    if (ids.has(scene.id)) errors.push(`id de cena duplicado: ${scene.id}`);
    ids.add(scene.id);
  }
  return errors;
}

export function defaultParams(scene) {
  return Object.fromEntries(scene.parameters.map(p => [p.id, p.default]));
}
