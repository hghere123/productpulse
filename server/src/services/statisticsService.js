export function twoProportionZTest(successA, totalA, successB, totalB) {
  if (!totalA || !totalB) {
    return { zScore: 0, pValue: 1, significant: false };
  }

  const pA = successA / totalA;
  const pB = successB / totalB;
  const pooled = (successA + successB) / (totalA + totalB);
  const standardError = Math.sqrt(pooled * (1 - pooled) * (1 / totalA + 1 / totalB));

  if (!standardError) {
    return { zScore: 0, pValue: 1, significant: false };
  }

  const zScore = (pB - pA) / standardError;
  const pValue = 2 * (1 - normalCdf(Math.abs(zScore)));

  return {
    zScore: Number(zScore.toFixed(3)),
    pValue: Number(pValue.toFixed(4)),
    significant: pValue < 0.05
  };
}

function normalCdf(value) {
  return 0.5 * (1 + erf(value / Math.sqrt(2)));
}

function erf(value) {
  const sign = value >= 0 ? 1 : -1;
  const x = Math.abs(value);
  const t = 1 / (1 + 0.3275911 * x);
  const coefficients = [0.254829592, -0.284496736, 1.421413741, -1.453152027, 1.061405429];
  const y =
    1 -
    (((((coefficients[4] * t + coefficients[3]) * t + coefficients[2]) * t + coefficients[1]) * t + coefficients[0]) *
      t *
      Math.exp(-x * x));
  return sign * y;
}
