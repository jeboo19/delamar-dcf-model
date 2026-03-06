import { useState, useMemo } from 'react';
import { calculateDCF } from './model/dcf';
import {
  DEFAULT_GOLD_PRICE,
  DEFAULT_SILVER_PRICE,
  DEFAULT_DISCOUNT_RATE,
} from './model/constants';
import MetricsCards from './components/MetricsCards';
import PriceControls from './components/PriceControls';
import CashFlowChart from './components/CashFlowChart';
import SensitivityTable from './components/SensitivityTable';
import ProjectionTable from './components/ProjectionTable';
import { Mountain } from 'lucide-react';

export default function App() {
  const [goldPrice, setGoldPrice] = useState(DEFAULT_GOLD_PRICE);
  const [silverPrice, setSilverPrice] = useState(DEFAULT_SILVER_PRICE);
  const [discountRate, setDiscountRate] = useState(DEFAULT_DISCOUNT_RATE);

  const result = useMemo(
    () => calculateDCF(goldPrice, silverPrice, discountRate),
    [goldPrice, silverPrice, discountRate]
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="border-b border-border bg-[#0a0a0a]/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center">
              <Mountain size={20} className="text-gold" />
            </div>
            <div>
              <h1 className="text-text-primary text-lg font-bold tracking-tight">
                DeLamar Gold Project
              </h1>
              <p className="text-text-muted text-xs">
                Discounted Cash Flow Model
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-xs text-text-muted">
            <span>Integra Resources (TSX-V: ITR)</span>
            <span className="text-border">|</span>
            <span>Dec 2025 Feasibility Study</span>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8 flex flex-col gap-8">
        {/* Project Summary Banner */}
        <div className="bg-gradient-to-r from-gold/5 via-gold/10 to-gold/5 border border-gold/20 rounded-xl px-6 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-gold font-semibold text-base">
                Idaho's Largest Permitted Gold-Silver Heap Leach Project
              </h2>
              <p className="text-text-secondary text-sm mt-1">
                910 koz Au + 17.4 Moz Ag payable over 12-year mine life | Initial capex $389M | AISC ${Math.round(result.aisc).toLocaleString()}/oz AuEq
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold tabular-nums font-medium">
                Au: ${goldPrice.toLocaleString()}/oz
              </span>
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-text-secondary tabular-nums font-medium">
                Ag: ${silverPrice}/oz
              </span>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <MetricsCards result={result} />

        {/* Price Controls */}
        <PriceControls
          goldPrice={goldPrice}
          silverPrice={silverPrice}
          discountRate={discountRate}
          onGoldPriceChange={setGoldPrice}
          onSilverPriceChange={setSilverPrice}
          onDiscountRateChange={setDiscountRate}
        />

        {/* Cash Flow Chart */}
        <CashFlowChart cashFlows={result.annualCashFlows} />

        {/* Sensitivity Table */}
        <SensitivityTable
          currentGoldPrice={goldPrice}
          silverPrice={silverPrice}
          discountRate={discountRate}
        />

        {/* Year-by-Year Projections */}
        <ProjectionTable cashFlows={result.annualCashFlows} />

        {/* Footer */}
        <footer className="border-t border-border pt-6 pb-8">
          <div className="flex flex-col md:flex-row justify-between gap-4 text-xs text-text-muted">
            <div className="max-w-2xl">
              <p className="font-medium text-text-secondary mb-1">Disclaimer</p>
              <p>
                This model is based on the Feasibility Study published by Integra Resources Corp. on
                December 17, 2025. Year-by-year production estimates are approximated from published
                LOM averages. This tool is for informational purposes only and does not constitute
                investment advice. Actual results may differ materially from projections.
              </p>
            </div>
            <div className="text-right">
              <p className="font-medium text-text-secondary mb-1">Source</p>
              <p>Integra Resources Corp.</p>
              <p>NI 43-101 Technical Report</p>
              <p>Lead Consultant: Forte Dynamics / SLR</p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
