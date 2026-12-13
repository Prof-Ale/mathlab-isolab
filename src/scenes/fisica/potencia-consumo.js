// Cena de Física — Potência elétrica e consumo de energia (E = P·t).
// Contrato: mathlab.iso/1. Aparelho genérico de potência constante P,
// usado h horas por dia durante d dias: E(kWh) = (P/1000)·h·d. A cena
// NÃO estima custo: sem uma tarifa declarada, converter kWh em dinheiro
// seria inventar número — a nota diz isso explicitamente.
//
// Escolha de projeção: maquete isométrica do aparelho sobre o
// tabuleiro, com painel frontal do medidor de energia (relógio +
// contador) e barras comparando o consumo. O brilho da lâmpada cresce
// em escala logarítmica com P (esquemático, declarado na nota), para
// a faixa inteira — de uma lâmpada a um chuveiro genérico — caber.
import { clamp, easeOutCubic, fmt } from "../../iso-engine.js";

/** Consumo de um aparelho de potência constante: E = P·t, com P
 *  convertido de W para kW e t = horas/dia × dias. Devolve também as
 *  horas totais e a potência em kW, para a conversão ficar explícita. */
export function computeConsumption(pW, hoursPerDay, days) {
  const powerKw = pW / 1000;
  const totalHours = hoursPerDay * days;
  return {
    pW, hoursPerDay, days,
    powerKw,
    totalHours,
    energyKwh: powerKw * totalHours,
    energyPerDayKwh: powerKw * hoursPerDay,
  };
}

const NAVY = "#0a2342";
const GOLD = "#e9a90c";
const TEAL = "#159a8c";
const BLUE = "#2f7fc4";
const CORAL = "#ef6f5c";

/** Número pt-BR sem zeros à direita: 15,0 → "15"; 0,10 → "0,1". */
function num(v, digits = 2) {
  let s = fmt(v, digits);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s.replace("-", "−");
}

export const consumptionScene = {
  contract: "mathlab.iso/1",
  id: "fisica-potencia-consumo",
  area: "Física",
  group: "Eletricidade",
  subject: "Potência elétrica e consumo",
  title: "Potência e consumo",
  subtitle: "E = P·t: do watt ao quilowatt-hora",
  parameters: [
    { id: "p", label: "Potência P do aparelho", min: 10, max: 5500, step: 10, default: 100, unit: "W" },
    { id: "horas", label: "Tempo de uso por dia", min: 0.5, max: 24, step: 0.5, default: 5, unit: "h/dia" },
    { id: "dias", label: "Período", min: 1, max: 31, step: 1, default: 30, unit: "dias" },
  ],
  note: "Hipóteses: aparelho genérico (sem marca) de potência constante P, ligado o mesmo tempo todos os dias do período. A faixa de P vai de uma lâmpada fraca até a ordem de grandeza de um chuveiro elétrico genérico (5.500 W). O consumo é E = P·t, com P convertido para kW (1 kW = 1.000 W) e t em horas, resultando em kWh. A cena não estima custo em dinheiro: sem uma tarifa de energia declarada, qualquer valor em reais seria inventado. O brilho da lâmpada cresce em escala logarítmica com P, só como indicação visual esquemática.",
  steps: [
    { id: "potencia", title: "Potência é rapidez" },
    { id: "tempo", title: "Tempo de uso" },
    { id: "energia", title: "E = P·t em kWh" },
    { id: "economizar", title: "Como economizar" },
  ],
  legend: [
    { color: TEAL, label: "aparelho genérico" },
    { color: GOLD, label: "lâmpada e brilho (~ potência)" },
    { color: NAVY, label: "medidor de energia (kWh)" },
    { color: CORAL, label: "barra do consumo no período" },
    { color: BLUE, label: "barra com metade do tempo de uso" },
  ],
  stepContent(params, i) {
    const { p, horas, dias } = params;
    const c = computeConsumption(p, horas, dias);
    return [
      {
        title: "Potência é rapidez",
        text: `A potência diz com que rapidez o aparelho transforma energia: P = ${fmt(p, 0)} W significa ${fmt(p, 0)} joules a cada segundo. Para a conta do consumo, convertemos para quilowatt: dividimos por 1.000.`,
        formula: `P = ${fmt(p, 0)} W = ${fmt(p, 0)}/1.000 = <strong>${num(c.powerKw, 3)} kW</strong>`,
      },
      {
        title: "Tempo de uso",
        text: `Consumo também depende de quanto tempo o aparelho fica ligado. Usando ${num(horas, 1)} h por dia durante ${fmt(dias, 0)} dias, o tempo total de funcionamento é o produto dos dois.`,
        formula: `t = ${num(horas, 1)} h/dia × ${fmt(dias, 0)} dias = <strong>${num(c.totalHours, 1)} h</strong>`,
      },
      {
        title: "E = P·t em kWh",
        text: "Energia é potência vezes tempo. Com P em kW e t em horas, o resultado sai direto em quilowatt-hora (kWh), a unidade que o medidor registra: 1 kWh é 1 kW funcionando por 1 hora.",
        formula: `E = ${num(c.powerKw, 3)} kW × ${num(c.totalHours, 1)} h = <strong>${num(c.energyKwh)} kWh</strong>`,
      },
      {
        title: "Como economizar",
        text: `Como E é proporcional a P e a t, há dois caminhos: um aparelho de menor potência ou menos tempo de uso. Usando metade do tempo, o consumo cai à metade: de ${num(c.energyKwh)} kWh para ${num(c.energyKwh / 2)} kWh. Quanto isso vale em dinheiro depende da tarifa de cada lugar — por isso a cena para no kWh e não inventa um preço.`,
        formula: `metade do tempo → E/2 = <strong>${num(c.energyKwh / 2)} kWh</strong>`,
      },
    ][i];
  },
  describe(params) {
    const { p, horas, dias } = params;
    const c = computeConsumption(p, horas, dias);
    return `Maquete isométrica de um aparelho genérico sobre o tabuleiro, com uma lâmpada acesa cujo brilho cresce com a potência, ligado por um fio a um medidor de energia com relógio e contador em quilowatt-hora. O aparelho tem potência de ${fmt(p, 0)} watts, ou seja, ${num(c.powerKw, 3)} quilowatts, e fica ligado ${num(horas, 1)} horas por dia durante ${fmt(dias, 0)} dias, totalizando ${num(c.totalHours, 1)} horas de uso. O consumo é potência vezes tempo: ${num(c.powerKw, 3)} quilowatts vezes ${num(c.totalHours, 1)} horas, igual a ${num(c.energyKwh)} quilowatt-hora no período. Duas barras comparam esse consumo com o de metade do tempo de uso, ${num(c.energyKwh / 2)} quilowatt-hora. A cena não estima custo em dinheiro, pois nenhuma tarifa foi declarada.`;
  },
  draw(r, params, progress) {
    const { p, horas, dias } = params;
    const c = computeConsumption(p, horas, dias);
    const mobile = r.width < 560;
    const ctx = r.ctx;
    const size = mobile ? 11.5 : 15;
    r.title("POTÊNCIA E CONSUMO", "E = P·t · do watt ao quilowatt-hora");
    r.fit(-4.35, 4.25, 6.6);
    r.board(9.5, 5);

    // --- Aparelho genérico (maquete isométrica, à esquerda) ---
    const glow = clamp(Math.log10(p / 10) / Math.log10(550), 0, 1); // log: esquemático
    const onIn = easeOutCubic(clamp(progress / 0.18, 0, 1));
    r.box(-3.35, -0.95, 0, 2.1, 1.9, 1.45, TEAL);
    // Painel frontal do aparelho: mostrador e botão.
    const face = [r.P(-3.05, 0.96, 0.45), r.P(-1.55, 0.96, 0.45),
      r.P(-1.55, 0.96, 1.15), r.P(-3.05, 0.96, 1.15)];
    r.poly(face, "rgba(255,250,240,.9)", NAVY, 2);
    const knob = r.P(-1.85, 0.98, 0.8);
    r.circle(knob[0], knob[1], mobile ? 6 : 9, CORAL, NAVY, 2);
    const dial = r.P(-2.75, 0.98, 0.8);
    r.circle(dial[0], dial[1], mobile ? 7 : 10, "#fffaf0", NAVY, 2);
    r.line(dial, [dial[0] + (mobile ? 4 : 6) * Math.cos(-0.6 - glow * 1.8),
      dial[1] + (mobile ? 4 : 6) * Math.sin(-0.6 - glow * 1.8)], CORAL, 2.4);

    // Lâmpada sobre o aparelho: haste, bulbo e raios de brilho.
    const stemBase = r.P(-2.3, 0, 1.45);
    const bulb = r.P(-2.3, 0, 2.55);
    r.line(stemBase, bulb, NAVY, 3.4);
    const bulbR = (mobile ? 15 : 22) + glow * (mobile ? 5 : 8);
    if (onIn > 0) {
      ctx.save();
      ctx.globalAlpha = onIn * (0.25 + 0.75 * glow);
      ctx.beginPath();
      ctx.arc(bulb[0], bulb[1], bulbR * (1.7 + glow), 0, Math.PI * 2);
      ctx.fillStyle = "rgba(233,169,12,.28)";
      ctx.fill();
      ctx.restore();
      const rayLen = (mobile ? 10 : 16) + glow * (mobile ? 12 : 22);
      for (let k = 0; k < 8; k++) {
        const ang = (k * Math.PI) / 4 + 0.4;
        const a = [bulb[0] + Math.cos(ang) * (bulbR + 5),
          bulb[1] + Math.sin(ang) * (bulbR + 5)];
        const b = [bulb[0] + Math.cos(ang) * (bulbR + 5 + rayLen * onIn),
          bulb[1] + Math.sin(ang) * (bulbR + 5 + rayLen * onIn)];
        r.line(a, b, GOLD, 3);
      }
    }
    r.circle(bulb[0], bulb[1], bulbR, onIn > 0.3 ? "#ffd968" : "#e8e2d2", NAVY, 2.4);
    r.text(mobile ? "aparelho" : "aparelho genérico", clamp(bulb[0], mobile ? 52 : 78, r.width - (mobile ? 52 : 78)),
      Math.max(r.titleSafe() + 12, bulb[1] - bulbR - (mobile ? 30 : 44)),
      size, "center", 800, "#5b6b7a");
    // Conversão W → kW explícita, sob o aparelho.
    const baseLabel = r.P(-2.3, 1.35, 0);
    r.text(`P = ${fmt(p, 0)} W = ${num(c.powerKw, 3)} kW`,
      clamp(baseLabel[0], 92, r.width - 92), baseLabel[1] + (mobile ? 4 : 8),
      size + 1, "center", 900, "#0d6e64");

    // --- Medidor de energia (painel frontal, à direita) ---
    const mx0 = r.width * (mobile ? 0.54 : 0.6);
    const mx1 = r.width - (mobile ? 14 : 36);
    const my0 = r.titleSafe() + (mobile ? 10 : 16);
    const my1 = my0 + (mobile ? 82 : 196);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse((mx0 + mx1) / 2, my1 + 10, (mx1 - mx0) * 0.46,
      mobile ? 7 : 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10,35,66,.13)";
    ctx.fill();
    ctx.restore();
    r.poly([[mx0, my0], [mx1, my0], [mx1, my1], [mx0, my1]], NAVY, NAVY, 2);
    r.textPlain("medidor de energia", (mx0 + mx1) / 2, my0 + (mobile ? 11 : 18),
      mobile ? 11 : 14, "center", 900, "#ffd968");

    // Fio do aparelho ao medidor, com traços andando (energia fluindo).
    const plug = r.P(-1.25, 0.6, 0.5);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(plug[0], plug[1]);
    ctx.quadraticCurveTo((plug[0] + mx0) / 2, Math.max(plug[1], my1) + 26,
      mx0 + 8, my1 - 18);
    ctx.strokeStyle = NAVY; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -progress * 160;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();

    // Relógio do medidor: ponteiro varre com o consumo acumulado
    // (escala logarítmica esquemática, como o brilho).
    const shown = c.energyKwh * easeOutCubic(clamp((progress - 0.5) / 0.26, 0, 1));
    const clockC = [(mx0 + mx1) / 2, my0 + (mobile ? 42 : 80)];
    const clockR = mobile ? 17 : 42;
    r.circle(clockC[0], clockC[1], clockR, "#fffaf0", GOLD, 3);
    for (let k = 0; k < 12; k++) {
      const ang = (k * Math.PI) / 6;
      r.line([clockC[0] + Math.cos(ang) * (clockR - 6),
        clockC[1] + Math.sin(ang) * (clockR - 6)],
        [clockC[0] + Math.cos(ang) * (clockR - 2),
        clockC[1] + Math.sin(ang) * (clockR - 2)], NAVY, 1.8);
    }
    const frac = clamp(Math.log10(1 + shown) / Math.log10(1 + 4100), 0, 1);
    const needleAng = -Math.PI / 2 + frac * Math.PI * 1.6;
    r.line(clockC, [clockC[0] + Math.cos(needleAng) * (clockR - 9),
      clockC[1] + Math.sin(needleAng) * (clockR - 9)], CORAL, 3.4);
    r.circle(clockC[0], clockC[1], 4, NAVY, null);

    // Contador digital do medidor (kWh acumulados no período).
    const cy0 = my1 - (mobile ? 24 : 50);
    r.poly([[mx0 + 12, cy0], [mx1 - 12, cy0], [mx1 - 12, my1 - 10],
      [mx0 + 12, my1 - 10]], "#0d2f57", GOLD, 2);
    ctx.save();
    ctx.font = `900 ${mobile ? 13 : 24}px system-ui, -apple-system, "Segoe UI", sans-serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd968";
    ctx.fillText(`${num(shown)} kWh`, (mx0 + mx1) / 2, (cy0 + my1 - 10) / 2);
    ctx.restore();

    // Tempo de uso (passo 2 em diante), entre aparelho e medidor.
    if (progress > 0.25) {
      const tIn = easeOutCubic(clamp((progress - 0.25) / 0.14, 0, 1));
      ctx.save(); ctx.globalAlpha = tIn;
      r.text(mobile
        ? `t = ${num(horas, 1)} h/dia × ${fmt(dias, 0)} = ${num(c.totalHours, 1)} h`
        : `t = ${num(horas, 1)} h/dia × ${fmt(dias, 0)} dias = ${num(c.totalHours, 1)} h`,
        clamp((plug[0] + mx0) / 2 + (mobile ? 6 : 0), 104, r.width - 104),
        my1 + (mobile ? 12 : 30), size, "center", 900, NAVY);
      ctx.restore();
    }

    // --- Barras comparando kWh (rodapé, acima da equação final) ---
    const bx0 = mobile ? 14 : 36;
    const bx1 = mobile ? r.width - 14 : r.width - 36;
    const barTop = r.height - (mobile ? 96 : 142);
    const barBot = r.height - 56;
    r.poly([[bx0, barTop], [bx1, barTop], [bx1, barBot], [bx0, barBot]],
      "rgba(255,250,240,.72)", "rgba(10,35,66,.35)", 1.6);
    const rows = [
      { label: mobile ? "uso atual" : `uso atual (${num(c.totalHours, 1)} h)`,
        value: c.energyKwh, color: CORAL,
        reveal: easeOutCubic(clamp((progress - 0.5) / 0.24, 0, 1)) },
      { label: mobile ? "½ do tempo" : "metade do tempo de uso",
        value: c.energyKwh / 2, color: BLUE,
        reveal: easeOutCubic(clamp((progress - 0.75) / 0.14, 0, 1)) },
    ];
    const rowH = (barBot - barTop) / 2;
    rows.forEach((row, i) => {
      const yLabel = barTop + i * rowH + (mobile ? 11 : 13);
      const yBar = yLabel + (mobile ? 10 : 12);
      const barH = mobile ? 11 : 14;
      const xBar0 = bx0 + 12, xBar1 = bx1 - 12;
      r.text(row.label, xBar0, yLabel, mobile ? 11 : 13.5, "left", 800, NAVY);
      if (row.reveal > 0.05)
        r.text(`${num(row.value)} kWh`, xBar1, yLabel,
          mobile ? 11 : 13.5, "right", 900, row.color);
      ctx.save();
      ctx.fillStyle = "rgba(10,35,66,.12)";
      ctx.fillRect(xBar0, yBar, xBar1 - xBar0, barH);
      ctx.fillStyle = row.color;
      ctx.fillRect(xBar0, yBar,
        (xBar1 - xBar0) * (row.value / c.energyKwh) * row.reveal, barH);
      ctx.strokeStyle = "rgba(10,35,66,.45)";
      ctx.strokeRect(xBar0, yBar, xBar1 - xBar0, barH);
      ctx.restore();
    });

    if (progress > 0.88) {
      const eq = mobile
        ? `E = ${num(c.powerKw, 3)} kW × ${num(c.totalHours, 1)} h = ${num(c.energyKwh)} kWh`
        : `E = P·t = ${num(c.powerKw, 3)} kW × ${num(c.totalHours, 1)} h = ${num(c.energyKwh)} kWh`;
      r.text(eq, r.width / 2, r.height - 34, mobile ? 16.5 : 25, "center", 900);
    }
  },
};
