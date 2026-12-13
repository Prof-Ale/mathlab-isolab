// Player de passos: lógica pura (testável) + estado da reprodução.
// Cada cena tem 4 passos; o progresso contínuo (0..1) mapeia para os passos.

export const STEP_TARGETS = [0.08, 0.38, 0.72, 1];
export const STEP_THRESHOLDS = [0.24, 0.56, 0.88];

export function stepIndexForProgress(progress) {
  if (progress < STEP_THRESHOLDS[0]) return 0;
  if (progress < STEP_THRESHOLDS[1]) return 1;
  if (progress < STEP_THRESHOLDS[2]) return 2;
  return 3;
}

export function clampStep(i, total = STEP_TARGETS.length) {
  return Math.max(0, Math.min(total - 1, i));
}
