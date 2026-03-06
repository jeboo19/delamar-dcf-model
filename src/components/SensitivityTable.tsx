import { useMemo } from 'react';
import { calculateDCF } from '../model/dcf';
import { SENSITIVITY_GOLD_PRICES } from '../model/constants';

interface SensitivityTableProps {
  currentGoldPrice: number;
  silverPrice: number;
  discountRate: number;
}

export default function SensitivityTable({
  currentGoldPrice,
  silverPrice,
  discountRate,
}: SensitivityTableProps) {
  const rows = useMemo(() => {
    return SENSITIVITY_GOLD_PRICES.map((goldPrice) => {
      const result = calculateDCF(goldPrice, silverPrice, discountRate);
      return {
        goldPrice,
        npv: result.npv,
        irr: result.irr,
        payback: result.paybackPeriod,
        totalFCF: result.totalAfterTaxCF,
        isCurrent: Math.abs(goldPrice - currentGoldPrice) <= 125,
      };
    });
  }, [silverPrice, discountRate, currentGoldPrice]);

  // Find max NPV for color scaling
  const maxNPV = Math.max(...rows.map((r) => r.npv));

  function getNPVColor(npv: number): string {
    if (npv < 0) return 'bg-negative/20 text-negative';
    const intensity = maxNPV > 0 ? npv / maxNPV : 0;
    if (intensity > 0.7) return 'bg-positive/20 text-positive';
    if (intensity > 0.4) return 'bg-positive/10 text-positive/80';
    return 'bg-positive/5 text-positive/60';
  }

  function getIRRColor(irr: number | null): string {
    if (irr === null || irr < 0) return 'text-negative';
    if (irr > 50) return 'text-positive';
    if (irr > 25) return 'text-positive/80';
    if (irr > 10) return 'text-text-primary';
    return 'text-text-secondary';
  }

  return (
    <div className="bg-surface-raised border border-border rounded-xl p-6">
      <h2 className="text-text-primary text-lg font-semibold mb-1">
        Gold Price Sensitivity
      </h2>
      <p className="text-text-muted text-sm mb-6">
        NPV, IRR, and payback across gold price scenarios (silver held at $
        {silverPrice}/oz, discount rate {discountRate}%)
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-text-secondary font-medium uppercase tracking-wider py-3 px-4 text-xs">
                Gold Price
              </th>
              <th className="text-right text-text-secondary font-medium uppercase tracking-wider py-3 px-4 text-xs">
                NPV₅%
              </th>
              <th className="text-right text-text-secondary font-medium uppercase tracking-wider py-3 px-4 text-xs">
                IRR
              </th>
              <th className="text-right text-text-secondary font-medium uppercase tracking-wider py-3 px-4 text-xs">
                Payback
              </th>
              <th className="text-right text-text-secondary font-medium uppercase tracking-wider py-3 px-4 text-xs">
                Total FCF
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.goldPrice}
                className={`border-b border-border/50 transition-colors ${
                  row.isCurrent
                    ? 'bg-gold/10 border-l-2 border-l-gold'
                    : 'hover:bg-surface-hover'
                }`}
              >
                <td className="py-3 px-4 tabular-nums font-medium">
                  <span className={row.isCurrent ? 'text-gold font-bold' : 'text-text-primary'}>
                    ${row.goldPrice.toLocaleString()}/oz
                  </span>
                  {row.isCurrent && (
                    <span className="ml-2 text-xs text-gold/70 font-normal">
                      current
                    </span>
                  )}
                </td>
                <td className={`py-3 px-4 tabular-nums text-right font-semibold rounded ${getNPVColor(row.npv)}`}>
                  ${(row.npv / 1000).toFixed(2)}B
                </td>
                <td className={`py-3 px-4 tabular-nums text-right font-medium ${getIRRColor(row.irr)}`}>
                  {row.irr !== null ? `${row.irr.toFixed(0)}%` : 'N/A'}
                </td>
                <td className="py-3 px-4 tabular-nums text-right text-text-secondary">
                  {row.payback !== null ? `${row.payback.toFixed(1)} yrs` : '> LOM'}
                </td>
                <td className="py-3 px-4 tabular-nums text-right text-text-secondary">
                  ${(row.totalFCF / 1000).toFixed(2)}B
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
