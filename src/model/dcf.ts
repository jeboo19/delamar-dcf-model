import {
  PRODUCTION_SCHEDULE,
  MINING_COST_PER_TONNE,
  PROCESSING_COST_PER_TONNE,
  GA_COST_PER_TONNE,
  SILVER_REFINING_COST,
  INITIAL_CAPEX,
  RECLAMATION_COST,
  SALVAGE_VALUE,
  ROYALTY_RATE,
  TAX_RATE,
} from './constants';
import { calculateIRR } from './irr';

export interface AnnualCashFlow {
  year: number;
  goldOz: number;       // koz
  silverOz: number;     // koz
  goldRevenue: number;  // $M
  silverRevenue: number; // $M
  totalRevenue: number; // $M
  royalties: number;    // $M
  miningCost: number;   // $M
  processingCost: number; // $M
  gaCost: number;       // $M
  refiningCost: number; // $M
  totalOpex: number;    // $M
  ebitda: number;       // $M
  sustainCapex: number; // $M
  reclamation: number;  // $M
  salvage: number;      // $M
  preTaxCashFlow: number; // $M
  taxes: number;        // $M
  afterTaxCashFlow: number; // $M
  cumulativeCashFlow: number; // $M
  isResidual: boolean;
}

export interface DCFResult {
  annualCashFlows: AnnualCashFlow[];
  npv: number;           // $M
  irr: number | null;    // %
  paybackPeriod: number | null; // years
  totalRevenue: number;  // $M
  totalAfterTaxCF: number; // $M
  avgAnnualCF: number;   // $M
  peakAnnualCF: number;  // $M
  aisc: number;          // $/oz AuEq
  cashCost: number;      // $/oz AuEq
}

// All internal calculations in $M to avoid unit mismatch
export function calculateDCF(
  goldPrice: number,
  silverPrice: number,
  discountRate: number
): DCFResult {
  const annualCashFlows: AnnualCashFlow[] = [];
  let cumulativeCF = -INITIAL_CAPEX; // $M

  // Year 0: Initial capex
  annualCashFlows.push({
    year: 0,
    goldOz: 0,
    silverOz: 0,
    goldRevenue: 0,
    silverRevenue: 0,
    totalRevenue: 0,
    royalties: 0,
    miningCost: 0,
    processingCost: 0,
    gaCost: 0,
    refiningCost: 0,
    totalOpex: 0,
    ebitda: 0,
    sustainCapex: INITIAL_CAPEX,
    reclamation: 0,
    salvage: 0,
    preTaxCashFlow: -INITIAL_CAPEX,
    taxes: 0,
    afterTaxCashFlow: -INITIAL_CAPEX,
    cumulativeCashFlow: cumulativeCF,
    isResidual: false,
  });

  let totalRevenue = 0;
  let totalAfterTaxCF = -INITIAL_CAPEX;
  let peakAnnualCF = 0;
  let totalGoldOz = 0;
  let totalSilverOz = 0;
  let totalOpexAll = 0; // $M
  let totalSustainCapex = 0; // $M

  for (const yearData of PRODUCTION_SCHEDULE) {
    // Production in actual ounces
    const goldOzActual = yearData.goldOz * 1000;
    const silverOzActual = yearData.silverOz * 1000;

    // Revenue in $M
    const goldRevenue = (goldOzActual * goldPrice) / 1e6;
    const silverRevenue = (silverOzActual * silverPrice) / 1e6;
    const revenue = goldRevenue + silverRevenue;

    // Operating costs in $M
    const totalTonneMined = (yearData.oreKt + yearData.wasteKt) * 1000;
    const oreTonneProcessed = yearData.oreKt * 1000;

    const miningCost = (totalTonneMined * MINING_COST_PER_TONNE) / 1e6;
    const processingCost = (oreTonneProcessed * PROCESSING_COST_PER_TONNE) / 1e6;
    const gaCost = (oreTonneProcessed * GA_COST_PER_TONNE) / 1e6;
    const refiningCost = (silverOzActual * SILVER_REFINING_COST) / 1e6;
    const royalties = revenue * ROYALTY_RATE;

    const totalOpex = miningCost + processingCost + gaCost + refiningCost + royalties;
    const ebitda = revenue - totalOpex;

    // Capex items (already in $M from constants)
    let reclamation = 0;
    if (yearData.year === 11 || yearData.year === 12) {
      reclamation = RECLAMATION_COST / 2;
    }
    let salvage = 0;
    if (yearData.year === 12) {
      salvage = SALVAGE_VALUE;
    }

    const preTaxCF = ebitda - yearData.sustainCapex - reclamation + salvage;
    const taxes = Math.max(0, preTaxCF * TAX_RATE);
    const afterTaxCF = preTaxCF - taxes;

    cumulativeCF += afterTaxCF;
    totalRevenue += revenue;
    totalAfterTaxCF += afterTaxCF;
    totalGoldOz += goldOzActual;
    totalSilverOz += silverOzActual;
    totalOpexAll += totalOpex;
    totalSustainCapex += yearData.sustainCapex;

    if (afterTaxCF > peakAnnualCF) {
      peakAnnualCF = afterTaxCF;
    }

    annualCashFlows.push({
      year: yearData.year,
      goldOz: yearData.goldOz,
      silverOz: yearData.silverOz,
      goldRevenue,
      silverRevenue,
      totalRevenue: revenue,
      royalties,
      miningCost,
      processingCost,
      gaCost,
      refiningCost,
      totalOpex,
      ebitda,
      sustainCapex: yearData.sustainCapex,
      reclamation,
      salvage,
      preTaxCashFlow: preTaxCF,
      taxes,
      afterTaxCashFlow: afterTaxCF,
      cumulativeCashFlow: cumulativeCF,
      isResidual: yearData.isResidual,
    });
  }

  // NPV calculation (all values already in $M)
  const cashFlowsForNPV = annualCashFlows.map((cf) => cf.afterTaxCashFlow);
  const rate = discountRate / 100;
  const npv = cashFlowsForNPV.reduce(
    (sum, cf, t) => sum + cf / Math.pow(1 + rate, t),
    0
  );

  // IRR
  const irr = calculateIRR(cashFlowsForNPV, 0.3);

  // Payback period
  let paybackPeriod: number | null = null;
  for (let i = 1; i < annualCashFlows.length; i++) {
    const prev = annualCashFlows[i - 1];
    const curr = annualCashFlows[i];
    if (prev.cumulativeCashFlow < 0 && curr.cumulativeCashFlow >= 0) {
      const fraction =
        Math.abs(prev.cumulativeCashFlow) /
        (Math.abs(prev.cumulativeCashFlow) + Math.abs(curr.cumulativeCashFlow - prev.cumulativeCashFlow));
      paybackPeriod = prev.year + fraction;
      break;
    }
  }

  // Average annual FCF (active mining years 1-10)
  const activeYears = annualCashFlows.filter(
    (cf) => cf.year >= 1 && cf.year <= 10
  );
  const avgAnnualCF =
    activeYears.reduce((sum, cf) => sum + cf.afterTaxCashFlow, 0) /
    activeYears.length;

  // AISC (co-product $/oz AuEq)
  const goldEqOz = totalGoldOz + totalSilverOz * (silverPrice / goldPrice);
  const aisc = goldEqOz > 0
    ? ((totalOpexAll + totalSustainCapex) * 1e6) / goldEqOz
    : 0;

  // Cash cost (co-product)
  const cashCost = goldEqOz > 0 ? (totalOpexAll * 1e6) / goldEqOz : 0;

  return {
    annualCashFlows,
    npv,
    irr,
    paybackPeriod,
    totalRevenue,
    totalAfterTaxCF,
    avgAnnualCF,
    peakAnnualCF,
    aisc,
    cashCost,
  };
}
