import { TrendingUp, TrendingDown, Clock, DollarSign, BarChart3, Pickaxe } from 'lucide-react';
import { formatCurrency, formatPercent } from '../lib/format';
import type { DCFResult } from '../model/dcf';

interface MetricsCardsProps {
  result: DCFResult;
}

interface CardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: 'gold' | 'green' | 'red' | 'blue';
}

function MetricCard({ label, value, subtitle, icon, accent = 'gold' }: CardProps) {
  const accentColors = {
    gold: 'border-gold/30 shadow-gold/5',
    green: 'border-positive/30 shadow-positive/5',
    red: 'border-negative/30 shadow-negative/5',
    blue: 'border-blue-500/30 shadow-blue-500/5',
  };

  const iconColors = {
    gold: 'text-gold',
    green: 'text-positive',
    red: 'text-negative',
    blue: 'text-blue-400',
  };

  return (
    <div
      className={`bg-surface-raised border ${accentColors[accent]} rounded-xl p-5 shadow-lg transition-all duration-200 hover:bg-surface-hover`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-text-secondary text-sm font-medium uppercase tracking-wider">
          {label}
        </span>
        <span className={iconColors[accent]}>{icon}</span>
      </div>
      <div className="tabular-nums text-2xl md:text-3xl font-bold text-text-primary">
        {value}
      </div>
      {subtitle && (
        <div className="text-text-muted text-sm mt-1">{subtitle}</div>
      )}
    </div>
  );
}

export default function MetricsCards({ result }: MetricsCardsProps) {
  const npvPositive = result.npv >= 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      <MetricCard
        label="After-Tax NPV₅%"
        value={formatCurrency(result.npv * 1e6)}
        subtitle={`${(result.npv / 389.1).toFixed(1)}x capex`}
        icon={npvPositive ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
        accent={npvPositive ? 'gold' : 'red'}
      />
      <MetricCard
        label="After-Tax IRR"
        value={result.irr !== null ? formatPercent(result.irr, 0) : 'N/A'}
        subtitle="Internal rate of return"
        icon={<BarChart3 size={20} />}
        accent="green"
      />
      <MetricCard
        label="Payback"
        value={
          result.paybackPeriod !== null
            ? `${result.paybackPeriod.toFixed(1)} yrs`
            : '> LOM'
        }
        subtitle="After initial capex"
        icon={<Clock size={20} />}
        accent="blue"
      />
      <MetricCard
        label="Avg Annual FCF"
        value={formatCurrency(result.avgAnnualCF * 1e6)}
        subtitle="Years 1–10 average"
        icon={<DollarSign size={20} />}
        accent="green"
      />
      <MetricCard
        label="Total LOM FCF"
        value={formatCurrency(result.totalAfterTaxCF * 1e6)}
        subtitle="After tax, after capex"
        icon={<DollarSign size={20} />}
        accent={result.totalAfterTaxCF >= 0 ? 'gold' : 'red'}
      />
      <MetricCard
        label="AISC"
        value={`$${Math.round(result.aisc).toLocaleString()}/oz`}
        subtitle="All-in sustaining cost"
        icon={<Pickaxe size={20} />}
        accent="blue"
      />
    </div>
  );
}
