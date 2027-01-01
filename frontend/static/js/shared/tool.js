export function randomChoices(population, weights, k = 1) {
  // 處理錯誤狀況
  if (population.length !== weights.length) {
    throw new Error("population's length is not equal to weights' length");
  }

  if (
    weights.some((weight) => weight < 0) ||
    weights.every((weight) => weight === 0) ||
    weights.length === 0
  ) {
    throw new Error("wrong weight value");
  }

  if (!Number.isInteger(k)) {
    throw new Error("wrong 'k'");
  }

  const totalWeight = sum(weights);
  const cumulativeWeights = [];
  let cumulativeWeight = 0;
  for (const weight of weights) {
    cumulativeWeight += weight;
    cumulativeWeights.push(cumulativeWeight);
  }

  let result = [];
  loop(k, () => {
    const r = Math.random() * totalWeight;
    for (let i = 0; i < cumulativeWeights.length; i++) {
      if (r < cumulativeWeights[i]) {
        result.push(population[i]);
        break;
      }
    }
  });
  return result;
}

export function sum(values) {
  let result = 0;
  for (const n of values) {
    result += n;
  }
  return result;
}

export function loop(times, func) {
  for (let i = 0; i < times; i++) {
    func();
  }
}

export function clamp(start, end, num) {
  return Math.min(Math.max(num, start), end);
}

/**
 * @param {Array[]} textes
 */
export function showTextWithCtx(ctx, textes, x, y) {
  ctx.save();

  let drawY = y;

  let lastStyle =
    textes.find(
      (item) => typeof item === "object" && item !== null && item.font != null,
    )?.font ?? "24px Arial";
  let lastColor =
    textes.find(
      (item) => typeof item === "object" && item !== null && item.color != null,
    )?.color ?? "#ffffff";
  let lastLineGap =
    textes.find(
      (item) => typeof item === "object" && item !== null && item.lineGap != null,
    )?.lineGap ?? 24;

  for (const item of textes) {
    lastStyle = item.font ?? lastStyle;
    lastColor = item.color ?? lastColor;
    lastLineGap = item.lineGap ?? lastLineGap;
    ctx.font = lastStyle;
    ctx.fillStyle = lastColor;

    let lines = [];

    if (typeof item === "string") {
      lines = [item];
    } else if (item.text) {
      lines = [item.text];
    } else if (item.textes) {
      lines = item.textes;
    }

    for (const text of lines) {
      ctx.fillText(text, x, drawY);
      drawY += lastLineGap;
    }
  }

  ctx.restore();
}
