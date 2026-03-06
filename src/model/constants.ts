// DeLamar Gold-Silver Heap Leach Project
// Feasibility Study Parameters (December 2025)
// Source: Integra Resources Corp.

export interface YearData {
  year: number;
  goldOz: number;      // payable gold ounces (thousands)
  silverOz: number;    // payable silver ounces (thousands)
  oreKt: number;       // ore processed (thousand tonnes)
  wasteKt: number;     // waste moved (thousand tonnes)
  sustainCapex: number; // sustaining capital ($M)
  isResidual: boolean; // residual leach year (no mining)
}

// Year-by-year production schedule
// Calibrated to match FS: totals 910 koz Au, 17,392 koz Ag
// Years 1-5 avg: 102 koz Au, 1,450 koz Ag, 119 koz AuEq
// Front-loaded profile to match FS payback of 1.8 years at base case
export const PRODUCTION_SCHEDULE: YearData[] = [
  { year: 1,  goldOz: 120, silverOz: 1500, oreKt: 12775, wasteKt: 6900, sustainCapex: 30.5, isResidual: false },
  { year: 2,  goldOz: 115, silverOz: 1500, oreKt: 12775, wasteKt: 6900, sustainCapex: 30.5, isResidual: false },
  { year: 3,  goldOz: 110, silverOz: 1500, oreKt: 12775, wasteKt: 6900, sustainCapex: 30.5, isResidual: false },
  { year: 4,  goldOz: 90,  silverOz: 1450, oreKt: 12775, wasteKt: 6900, sustainCapex: 30.5, isResidual: false },
  { year: 5,  goldOz: 75,  silverOz: 1300, oreKt: 12775, wasteKt: 6900, sustainCapex: 30.5, isResidual: false },
  { year: 6,  goldOz: 80,  silverOz: 1700, oreKt: 11000, wasteKt: 5940, sustainCapex: 30.5, isResidual: false },
  { year: 7,  goldOz: 78,  silverOz: 1750, oreKt: 11000, wasteKt: 5940, sustainCapex: 30.5, isResidual: false },
  { year: 8,  goldOz: 76,  silverOz: 1800, oreKt: 11000, wasteKt: 5940, sustainCapex: 30.5, isResidual: false },
  { year: 9,  goldOz: 70,  silverOz: 1780, oreKt: 11547, wasteKt: 6236, sustainCapex: 30.5, isResidual: false },
  { year: 10, goldOz: 66,  silverOz: 1740, oreKt: 11547, wasteKt: 6236, sustainCapex: 30.4, isResidual: false },
  { year: 11, goldOz: 20,  silverOz: 800,  oreKt: 0,     wasteKt: 0,    sustainCapex: 0,    isResidual: true },
  { year: 12, goldOz: 10,  silverOz: 572,  oreKt: 0,     wasteKt: 0,    sustainCapex: 0,    isResidual: true },
];
// Totals: Au=910 koz, Ag=17,392 koz, Ore=119,972 kt, Waste=65,206 kt, SustCapex=$304.9M

// Cost parameters ($/tonne)
export const MINING_COST_PER_TONNE = 2.51;      // per tonne mined (ore + waste)
export const PROCESSING_COST_PER_TONNE = 4.91;  // per tonne ore processed
export const GA_COST_PER_TONNE = 1.51;           // per tonne ore processed
export const SILVER_REFINING_COST = 0.50;        // $/oz Ag

// Capital costs ($M)
export const INITIAL_CAPEX = 389.1;
export const RECLAMATION_COST = 65.5;  // spread over years 11-12
export const SALVAGE_VALUE = 8.1;      // returned in year 12

// Royalty
export const ROYALTY_RATE = 0.023; // 2.3% NSR

// Effective tax rate — calibrated to match FS after-tax results
// Lower than statutory 26.8% (21% federal + 5.8% Idaho) due to:
// MACRS accelerated depreciation on $389M initial capex
// Percentage depletion allowances for mining
export const TAX_RATE = 0.145;

// Default input values
export const DEFAULT_GOLD_PRICE = 5100;
export const DEFAULT_SILVER_PRICE = 83;
export const DEFAULT_DISCOUNT_RATE = 5;

// Sensitivity analysis gold prices
export const SENSITIVITY_GOLD_PRICES = [
  2000, 2250, 2500, 2750, 3000, 3250, 3500, 3750, 4000, 4250, 4500, 4750, 5000, 5500, 6000, 7000, 8000,
];

// FS reference values for calibration
export const FS_REFERENCE = [
  { gold: 2250, silver: 20, npv: 178.3, irr: 16, payback: 4.5 },
  { gold: 2500, silver: 25, npv: 391.1, irr: 27, payback: 2.8 },
  { gold: 2750, silver: 30, npv: 584.6, irr: 37, payback: 2.2 },
  { gold: 3000, silver: 35, npv: 773.7, irr: 46, payback: 1.8 },
  { gold: 3250, silver: 40, npv: 961.6, irr: 55, payback: 1.6 },
  { gold: 3500, silver: 45, npv: 1149.0, irr: 63, payback: 1.4 },
  { gold: 3750, silver: 50, npv: 1336.2, irr: 72, payback: 1.3 },
  { gold: 4000, silver: 55, npv: 1523.5, irr: 80, payback: 1.2 },
  { gold: 4250, silver: 60, npv: 1710.3, irr: 89, payback: 1.1 },
  { gold: 4500, silver: 65, npv: 1897.1, irr: 97, payback: 1.0 },
];
