import type { AnnualCashFlow } from '../model/dcf';

interface ProjectionTableProps {
  cashFlows: AnnualCashFlow[];
}

function fmt(v: number, decimals = 1): string {
  if (v === 0) return '—';
  const sign = v < 0 ? '-' : '';
  return `${sign}$${Math.abs(v).toFixed(decimals)}`;
}

export default function ProjectionTable({ cashFlows }: ProjectionTableProps) {
  // Compute totals for footer
  const totals = cashFlows.reduce(
    (acc, cf) => ({
      goldOz: acc.goldOz + cf.goldOz,
      silverOz: acc.silverOz + cf.silverOz,
      totalRevenue: acc.totalRevenue + cf.totalRevenue,
      totalOpex: acc.totalOpex + cf.totalOpex,
      ebitda: acc.ebitda + cf.ebitda,
      sustainCapex: acc.sustainCapex + cf.sustainCapex,
      taxes: acc.taxes + cf.taxes,
      afterTaxCF: acc.afterTaxCF + cf.afterTaxCashFlow,
    }),
    {
      goldOz: 0,
      silverOz: 0,
      totalRevenue: 0,
      totalOpex: 0,
      ebitda: 0,
      sustainCapex: 0,
      taxes: 0,
      afterTaxCF: 0,
    }
  );

  return (
    <div className="bg-surface-raised border border-border rounded-xl p-6">
      <h2 className="text-text-primary text-lg font-semibold mb-1">
        Year-by-Year Projections
      </h2>
      <p className="text-text-muted text-sm mb-6">
        All values in $M except production (koz)
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm whitespace-nowrap">
          <thead>
            <tr className="border-b border-border">
              {[
                'Year',
                'Au (koz)',
                'Ag (koz)',
                'Revenue',
                'Opex',
                'EBITDA',
                'Capex',
                'Taxes',
                'FCF',
                'Cum. FCF',
              ].map((h) => (
                <th
                  key={h}
                  className={`text-text-secondary font-medium uppercase tracking-wider py-3 px-3 text-xs ${
                    h === 'Year' ? 'text-left' : 'text-right'
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cashFlows.map((cf) => {
              const isYear0 = cf.year === 0;
              const isResidual = cf.isResidual;
              const rowClass = isYear0
                ? 'bg-negative/5'
                : isResidual
                ? 'bg-surface/50'
                : '';

              return (
                <tr
                  key={cf.year}
                  className={`border-b border-border/30 hover:bg-surface-hover transition-colors ${rowClass}`}
                >
                  <td className="py-2.5 px-3 font-medium text-text-primary">
                    {isYear0 ? '0' : cf.year}
                    {isResidual && (
                      <span className="ml-1 text-text-muted text-xs">*</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-text-secondary">
                    {cf.goldOz > 0 ? cf.goldOz.toFixed(0) : '—'}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-text-secondary">
                    {cf.silverOz > 0 ? cf.silverOz.toLocaleString() : '—'}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-text-primary font-medium">
                    {cf.totalRevenue > 0 ? fmt(cf.totalRevenue) : '—'}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-negative/80">
                    {cf.totalOpex > 0 ? fmt(cf.totalOpex) : '—'}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-text-primary">
                    {!isYear0 ? fmt(cf.ebitda) : '—'}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-negative/80">
                    {cf.sustainCapex > 0 ? fmt(cf.sustainCapex) : '—'}
                  </td>
                  <td className="py-2.5 px-3 tabular-nums text-right text-negative/60">
                    {cf.taxes > 0 ? fmt(cf.taxes) : '—'}
                  </td>
                  <td
                    className={`py-2.5 px-3 tabular-nums text-right font-semibold ${
                      cf.afterTaxCashFlow >= 0
                        ? 'text-positive'
                        : 'text-negative'
                    }`}
                  >
                    {fmt(cf.afterTaxCashFlow)}
                  </td>
                  <td
                    className={`py-2.5 px-3 tabular-nums text-right ${
                      cf.cumulativeCashFlow >= 0
                        ? 'text-gold'
                        : 'text-negative/70'
                    }`}
                  >
                    {fmt(cf.cumulativeCashFlow)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border font-semibold">
              <td className="py-3 px-3 text-text-primary">Total</td>
              <td className="py-3 px-3 tabular-nums text-right text-text-secondary">
                {totals.goldOz.toFixed(0)}
              </td>
              <td className="py-3 px-3 tabular-nums text-right text-text-secondary">
                {totals.silverOz.toLocaleString()}
              </td>
              <td className="py-3 px-3 tabular-nums text-right text-text-primary">
                {fmt(totals.totalRevenue)}
              </td>
              <td className="py-3 px-3 tabular-nums text-right text-negative/80">
                {fmt(totals.totalOpex)}
              </td>
              <td className="py-3 px-3 tabular-nums text-right text-text-primary">
                {fmt(totals.ebitda)}
              </td>
              <td className="py-3 px-3 tabular-nums text-right text-negative/80">
                {fmt(totals.sustainCapex)}
              </td>
              <td className="py-3 px-3 tabular-nums text-right text-negative/60">
                {fmt(totals.taxes)}
              </td>
              <td
                className={`py-3 px-3 tabular-nums text-right ${
                  totals.afterTaxCF >= 0 ? 'text-positive' : 'text-negative'
                }`}
              >
                {fmt(totals.afterTaxCF)}
              </td>
              <td className="py-3 px-3"></td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="text-text-muted text-xs mt-4">
        * Residual leach years (no active mining). Capex in Year 0 = initial capital investment of $389.1M.
      </p>
    </div>
  );
}
