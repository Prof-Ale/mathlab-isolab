// Cena de Física — Indução eletromagnética (Faraday–Lenz).
// Contrato: mathlab.iso/1.
//
// Um ímã em barra se move em relação a uma bobina: o fluxo magnético
// através das espiras varia de ΔΦ num intervalo Δt e surge uma força
// eletromotriz induzida média
//   ε = ΔΦ/Δt        (módulo; ΔΦ convertido de mWb para Wb)
// O sentido da corrente induzida é dado pela lei de Lenz: ela se opõe
// à variação do fluxo — ímã entrando (fluxo aumentando) e ímã saindo
// (fluxo diminuindo) produzem correntes em sentidos opostos, e o
// ponteiro do galvanômetro deflete para lados opostos.
//
// ΔΦ e Δt são parâmetros do modelo escolar (não medidos do desenho);
// ε é o valor médio no intervalo. Convenção do sinal: corrente
// positiva = ponteiro para a direita, que ocorre com o ímã saindo.
// Painel frontal/maquete sobre o tabuleiro.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** ε médio = ΔΦ/Δt, com ΔΦ convertido de mWb para Wb (÷1000).
 *  sentido 0 = ímã entrando (fluxo aumentando), 1 = saindo (fluxo
 *  diminuindo). Por Lenz, a corrente induzida inverte entre os dois
 *  casos: currentSign −1 entrando, +1 saindo (convenção declarada). */
export function computeInduction(deltaPhiMilliWb, deltaTS, sentido) {
  const emfV = (deltaPhiMilliWb / 1000) / deltaTS;
  const currentSign = sentido === 1 ? 1 : -1;
  return {
    deltaPhiMilliWb,
    deltaTS,
    sentido,
    emfV,
    currentSign,
    signedEmfV: currentSign * emfV,
    fluxo: sentido === 1 ? "diminuindo" : "aumentando",
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita: 0,50 → "0,5"; 50,0 → "50". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const inductionScene = {
  contract: "mathlab.iso/1",
  id: "fisica-inducao",
  area: "Física",
  group: "Eletricidade",
  subject: "Indução eletromagnética",
  title: "Indução",
  subtitle: "Faraday–Lenz: ε = ΔΦ/Δt",
  parameters: [
    { id: "dphi", label: "Variação de fluxo ΔΦ", min: 10, max: 200, step: 10, default: 50, unit: "mWb" },
    { id: "dt", label: "Intervalo de tempo Δt", min: 0.05, max: 0.5, step: 0.05, default: 0.1, unit: "s" },
    { id: "sentido", label: "Ímã (0 entrando · 1 saindo)", min: 0, max: 1, step: 1, default: 0, unit: "0/1" },
  ],
  note: "Hipóteses: modelo escolar de Faraday–Lenz. ΔΦ e Δt são parâmetros dados pelos sliders (não medidos do desenho) e ε = ΔΦ/Δt é a força eletromotriz média no intervalo, com ΔΦ convertido de mWb para Wb. O polo norte do ímã aponta para a bobina; entrando, o fluxo através das espiras aumenta, e saindo, diminui. Pela lei de Lenz a corrente induzida se opõe à variação do fluxo, por isso inverte de sentido entre entrar e sair — convenção do desenho: ponteiro do galvanômetro para a direita é corrente positiva (ímã saindo) e para a esquerda, negativa (ímã entrando). A deflexão do ponteiro é esquemática (cresce com ε, sem escala linear).",
  steps: [
    { id: "fluxo", title: "Fluxo magnético na bobina" },
    { id: "variacao", title: "O fluxo está variando" },
    { id: "faraday", title: "ε = ΔΦ/Δt" },
    { id: "lenz", title: "Lei de Lenz: o sentido" },
  ],
  legend: [
    { color: CORAL, label: "polo norte (N) do ímã" },
    { color: BLUE, label: "polo sul (S) do ímã" },
    { color: GOLD, label: "bobina (espiras)" },
    { color: TEAL, label: "linhas de fluxo magnético" },
    { color: NAVY, label: "galvanômetro e fios" },
  ],
  stepContent(params, i) {
    const { dphi, dt, sentido } = params;
    const k = computeInduction(dphi, dt, sentido);
    const entrando = sentido === 0;
    return [
      {
        title: "Fluxo magnético na bobina",
        text: `O ímã em barra, com o polo norte voltado para a bobina, cria um campo magnético que atravessa as espiras: esse atravessamento é o fluxo magnético Φ. Ímã parado, fluxo constante — e nenhuma corrente induzida.`,
        formula: `Φ = fluxo através das espiras`,
      },
      {
        title: "O fluxo está variando",
        text: entrando
          ? `Ao empurrar o ímã para dentro da bobina, cada vez mais linhas de campo atravessam as espiras: o fluxo aumenta de ΔΦ = ${num(dphi, 0)} mWb em Δt = ${num(dt)} s. É a variação do fluxo — não o fluxo em si — que induz corrente.`
          : `Ao puxar o ímã para fora da bobina, cada vez menos linhas de campo atravessam as espiras: o fluxo diminui de ΔΦ = ${num(dphi, 0)} mWb em Δt = ${num(dt)} s. É a variação do fluxo — não o fluxo em si — que induz corrente.`,
        formula: `ΔΦ = <strong>${num(dphi, 0)} mWb</strong> em Δt = <strong>${num(dt)} s</strong> (fluxo ${k.fluxo})`,
      },
      {
        title: "ε = ΔΦ/Δt",
        text: `Faraday: a força eletromotriz induzida média é a taxa de variação do fluxo. Convertendo ΔΦ para weber, ε = (${num(dphi, 0)}/1000) / ${num(dt)} = ${num(k.emfV)} V. Variar o mesmo fluxo em menos tempo (Δt menor) gera ε maior.`,
        formula: `ε = ΔΦ/Δt = ${num(dphi / 1000, 3)} Wb / ${num(dt)} s = <strong>${num(k.emfV)} V</strong>`,
      },
      {
        title: "Lei de Lenz: o sentido",
        text: entrando
          ? "Lenz: a corrente induzida se opõe à causa que a produziu. Como o fluxo está aumentando, ela circula criando um campo contrário, tentando frear o aumento — o ponteiro deflete para a esquerda. Se o ímã passar a sair, a corrente inverte."
          : "Lenz: a corrente induzida se opõe à causa que a produziu. Como o fluxo está diminuindo, ela circula criando um campo no mesmo sentido, tentando sustentar o fluxo — o ponteiro deflete para a direita, ao contrário do caso do ímã entrando.",
        formula: entrando
          ? `fluxo aumentando → corrente se opõe ao aumento (ponteiro ←)`
          : `fluxo diminuindo → corrente se opõe à diminuição (ponteiro →)`,
      },
    ][i];
  },
  describe(params) {
    const { dphi, dt, sentido } = params;
    const k = computeInduction(dphi, dt, sentido);
    return `Maquete frontal sobre o tabuleiro isométrico de uma bobina de espiras douradas com um ímã em barra à esquerda, polo norte coral voltado para a bobina e polo sul azul atrás. O ímã está ${sentido === 0 ? "entrando na bobina, e o fluxo magnético através das espiras está aumentando" : "saindo da bobina, e o fluxo magnético através das espiras está diminuindo"}, com variação de fluxo de ${num(dphi, 0)} miliwebers em ${num(dt)} segundos. Pela lei de Faraday, a força eletromotriz induzida média é delta fi sobre delta t, igual a ${num(k.emfV)} volts. Pela lei de Lenz, a corrente induzida se opõe à variação do fluxo e o ponteiro do galvanômetro, ligado à bobina, deflete para a ${sentido === 0 ? "esquerda" : "direita"}.`;
  },
  draw(r, params, progress) {
    const { dphi, dt, sentido } = params;
    const k = computeInduction(dphi, dt, sentido);
    const entrando = sentido === 0;
    const mobile = r.width < 560;
    r.title("INDUÇÃO", "Faraday–Lenz: ε = ΔΦ/Δt");
    r.fit(-3.7, 4.3, 6.25);
    r.board(9, 4.8);

    const left = mobile ? 18 : 46;
    const right = r.width - left;
    const top = r.titleSafe() + (mobile ? 12 : 20);
    const bottom = r.height - (mobile ? 62 : 76);
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;

    // Geometria: bobina à direita do centro, ímã à esquerda dela no
    // mesmo eixo, galvanômetro embaixo da bobina.
    const coilX = left + (right - left) * (mobile ? 0.66 : 0.62);
    const axisY = top + (bottom - top) * 0.38;
    const coilRx = mobile ? 17 : 27;   // raio horizontal de cada espira
    const coilRy = mobile ? 44 : 84;   // raio vertical de cada espira
    const turns = 5;
    const turnGap = mobile ? 13 : 20;
    const coilW = (turns - 1) * turnGap;
    const magW = mobile ? 92 : 150, magH = mobile ? 30 : 44;

    // Posição do ímã: avança (entrando) ou recua (saindo) ao longo
    // dos passos 2–4; a ponta N é a referência.
    const move = easeOutCubic(clamp((progress - 0.25) / 0.55, 0, 1));
    const tipFar = coilX - coilRx - (mobile ? 58 : 96);  // longe da bobina
    const tipNear = coilX + coilW * 0.55;                // dentro das espiras
    const tipX = entrando
      ? tipFar + (tipNear - tipFar) * move
      : tipNear + (tipFar - tipNear) * move;
    const magX = tipX - magW; // canto esquerdo do ímã

    // Sombra e fundo do painel.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(r.width / 2, bottom + 12, (right - left) * 0.46,
      mobile ? 8 : 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();
    r.poly([[left, top], [right, top], [right, bottom], [left, bottom]],
      "rgba(255,250,240,.55)", "rgba(10,35,66,.4)", 2);

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();

    // Eixo da bobina/ímã tracejado.
    r.line([left + 10, axisY], [right - 10, axisY],
      "rgba(10,35,66,.3)", 1.6, [6, 6]);

    // Linhas de fluxo: saem do polo N, atravessam a bobina e voltam
    // por fora (esquemáticas); intensificam com a variação (passo 2+).
    const fluxIn = easeOutCubic(clamp((progress - 0.05) / 0.2, 0, 1));
    if (fluxIn > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35 + 0.65 * easeOutCubic(clamp((progress - 0.25) / 0.25, 0, 1));
      const endX = coilX + coilW + coilRx + (mobile ? 26 : 44);
      for (const sgn of [-1, 0, 1]) {
        const spread = sgn * (mobile ? 34 : 56);
        ctx.beginPath();
        ctx.moveTo(tipX, axisY + sgn * magH * 0.22);
        ctx.quadraticCurveTo(coilX + coilW / 2, axisY + spread * 1.15,
          endX, axisY + spread * 0.55);
        ctx.strokeStyle = TEAL;
        ctx.lineWidth = mobile ? 2 : 2.8;
        ctx.setLineDash([7, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        // Seta no fim da linha de fluxo.
        const ax = endX, ay = axisY + spread * 0.55;
        r.poly([[ax - 9, ay - 4.5], [ax - 9, ay + 4.5], [ax, ay]], TEAL, null);
      }
      ctx.restore();
    }

    // Bobina: espiras como elipses verticais deslocadas (maquete).
    for (let j = turns - 1; j >= 0; j--) {
      const x = coilX + j * turnGap;
      ctx.beginPath();
      ctx.ellipse(x, axisY, coilRx, coilRy, 0, 0, Math.PI * 2);
      ctx.strokeStyle = j % 2 ? "#b57f04" : GOLD;
      ctx.lineWidth = mobile ? 4 : 6;
      ctx.stroke();
    }
    // Suporte da bobina.
    r.line([coilX + coilW / 2, axisY + coilRy],
      [coilX + coilW / 2, bottom - (mobile ? 66 : 92)], NAVY, 3);

    // Ímã em barra: metade S (azul, atrás) e metade N (coral, na ponta).
    const magY = axisY - magH / 2;
    const ext = mobile ? [8, -6] : [14, -9];
    r.poly([[magX + ext[0], magY + ext[1]], [tipX + ext[0], magY + ext[1]],
      [tipX, magY], [magX, magY]], "#33506e", null); // face superior
    r.poly([[magX, magY], [magX + magW / 2, magY],
      [magX + magW / 2, magY + magH], [magX, magY + magH]], BLUE, NAVY, 2);
    r.poly([[magX + magW / 2, magY], [tipX, magY],
      [tipX, magY + magH], [magX + magW / 2, magY + magH]], CORAL, NAVY, 2);
    r.text("S", magX + magW / 4, axisY, mobile ? 16 : 22, "center", 900, "#ffffff");
    r.text("N", magX + (3 * magW) / 4, axisY, mobile ? 16 : 22, "center", 900, "#ffffff");

    // Seta do movimento do ímã (passo 2 em diante).
    if (progress > 0.25) {
      const dir = entrando ? 1 : -1;
      const ax0 = magX + magW / 2 - dir * (mobile ? 22 : 34);
      const ax1 = magX + magW / 2 + dir * (mobile ? 22 : 34);
      const ay = magY - (mobile ? 14 : 20);
      r.line([ax0, ay], [ax1, ay], NAVY, 3);
      r.poly([[ax1 - dir * 10, ay - 5], [ax1 - dir * 10, ay + 5], [ax1, ay]],
        NAVY, null);
    }

    // Galvanômetro embaixo da bobina, ligado por fios às espiras.
    const galX = coilX + coilW / 2;
    const galY = bottom - (mobile ? 36 : 48);
    const galR = mobile ? 23 : 38;
    r.line([coilX, axisY + coilRy * 0.82], [galX - galR * 0.55, galY - galR * 0.7],
      NAVY, 2.6);
    r.line([coilX + coilW, axisY + coilRy * 0.82], [galX + galR * 0.55, galY - galR * 0.7],
      NAVY, 2.6);
    r.circle(galX, galY, galR, "#fffaf0", NAVY, 2.6);
    // Marcas do mostrador: − à esquerda, 0 no topo, + à direita.
    r.text("−", galX - galR * 0.68, galY - galR * 0.42, size, "center", 900, NAVY);
    r.text("0", galX, galY - galR * 0.72, size, "center", 900, NAVY);
    r.text("+", galX + galR * 0.68, galY - galR * 0.42, size, "center", 900, NAVY);
    // Ponteiro: parado no zero até o fluxo variar; depois deflete
    // para o lado que Lenz manda, mais quanto maior ε (esquemático).
    const deflect = easeOutCubic(clamp((progress - 0.3) / 0.3, 0, 1));
    const ang = k.currentSign * (k.emfV / (k.emfV + 0.5)) * 1.05 * deflect;
    const px = galX + Math.sin(ang) * galR * 0.78;
    const py = galY - Math.cos(ang) * galR * 0.78;
    r.line([galX, galY], [px, py], CORAL, mobile ? 3 : 4);
    r.circle(galX, galY, 4, NAVY, null);
    ctx.restore(); // fim do recorte ao painel

    // Rótulos.
    r.text("bobina", mobile ? right - 8 : coilX + coilW / 2,
      Math.max(top + 10, axisY - coilRy - (mobile ? 11 : 14)),
      size, mobile ? "right" : "center", 900, "#9a6d02");
    r.text(entrando ? "ímã entrando" : "ímã saindo",
      clamp(magX + magW / 2, left + 44, right - 44),
      Math.min(bottom - 10, magY + magH + (mobile ? 13 : 17)),
      size, "center", 900, NAVY);
    if (!mobile)
      r.text("galvanômetro", galX + galR + 12, galY, 13.5, "left", 800, NAVY);

    // Fórmula do passo em foco, canto superior direito.
    const chipY = top + (mobile ? 12 : 17);
    if (progress > 0.5 && progress < 0.75) {
      r.text(mobile ? `ε = ${num(k.emfV)} V`
          : `ε = ΔΦ/Δt = ${num(k.emfV)} V`,
        right - 10, chipY, mobile ? 12 : 17, "right", 900, NAVY);
    } else if (progress >= 0.75 && progress <= 0.88) {
      r.text(mobile ? (entrando ? "Lenz: ponteiro ←" : "Lenz: ponteiro →")
          : `Lenz: opõe-se ao fluxo ${k.fluxo} (ponteiro ${entrando ? "←" : "→"})`,
        right - 10, chipY, mobile ? 12 : 17, "right", 900, "#c7432f");
    }

    if (progress > 0.88) {
      const eq = mobile
        ? `ε = ΔΦ/Δt = ${num(k.emfV)} V`
        : `ε = ΔΦ/Δt = ${num(dphi / 1000, 3)} Wb / ${num(dt)} s = ${num(k.emfV)} V`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
