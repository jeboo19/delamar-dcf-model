// Internal Rate of Return calculation using Newton-Raphson method

function npvAtRate(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((sum, cf, t) => sum + cf / Math.pow(1 + rate, t), 0);
}

function npvDerivative(cashFlows: number[], rate: number): number {
  return cashFlows.reduce((sum, cf, t) => {
    if (t === 0) return sum;
    return sum - t * cf / Math.pow(1 + rate, t + 1);
  }, 0);
}

export function calculateIRR(cashFlows: number[], guess = 0.1, maxIterations = 100, tolerance = 1e-7): number | null {
  let rate = guess;

  for (let i = 0; i < maxIterations; i++) {
    const npv = npvAtRate(cashFlows, rate);
    const derivative = npvDerivative(cashFlows, rate);

    if (Math.abs(derivative) < 1e-12) {
      // Try a different guess
      rate = rate + 0.05;
      continue;
    }

    const newRate = rate - npv / derivative;

    if (Math.abs(newRate - rate) < tolerance) {
      return newRate * 100; // Return as percentage
    }

    rate = newRate;

    // Keep rate in reasonable bounds
    if (rate < -0.5) rate = -0.5;
    if (rate > 10) rate = 10;
  }

  // If Newton-Raphson fails, try bisection
  return bisectionIRR(cashFlows);
}

function bisectionIRR(cashFlows: number[], maxIterations = 200): number | null {
  let low = -0.5;
  let high = 10.0;

  const npvLow = npvAtRate(cashFlows, low);
  const npvHigh = npvAtRate(cashFlows, high);

  if (npvLow * npvHigh > 0) return null; // No sign change

  for (let i = 0; i < maxIterations; i++) {
    const mid = (low + high) / 2;
    const npvMid = npvAtRate(cashFlows, mid);

    if (Math.abs(npvMid) < 1e-6 || (high - low) / 2 < 1e-8) {
      return mid * 100;
    }

    if (npvMid * npvAtRate(cashFlows, low) < 0) {
      high = mid;
    } else {
      low = mid;
    }
  }

  return ((low + high) / 2) * 100;
}
