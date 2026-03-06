import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import type { AnnualCashFlow } from '../model/dcf';
import { formatMillions } from '../lib/format';

interface CashFlowChartProps {
  cashFlows: AnnualCashFlow[];
}

interface PayloadItem {
  name: string;
  value: number;
  color: string;
}

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: PayloadItem[]; label?: string }) {
  if (!active || !payload?.length) return null;

  const data = payload;
  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg p-4 shadow-2xl">
      <p className="text-text-primary font-semibold mb-2">
        {label === '0' ? 'Year 0 (Construction)' : `Year ${label}`}
      </p>
      {data.map((entry, i) => (
        <div key={i} className="flex justify-between gap-6 text-sm">
          <span className="text-text-secondary">{entry.name}</span>
          <span className="tabular-nums font-medium" style={{ color: entry.color }}>
            {formatMillions(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function CashFlowChart({ cashFlows }: CashFlowChartProps) {
  const chartData = cashFlows.map((cf) => ({
    year: `${cf.year}`,
    'After-Tax FCF': cf.afterTaxCashFlow,
    'Cumulative CF': cf.cumulativeCashFlow,
  }));

  return (
    <div className="bg-surface-raised border border-border rounded-xl p-6">
      <h2 className="text-text-primary text-lg font-semibold mb-1">
        Annual Cash Flow Profile
      </h2>
      <p className="text-text-muted text-sm mb-6">
        After-tax free cash flow by year (bars) with cumulative cash flow (line)
      </p>
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#1a1a1a"
              vertical={false}
            />
            <XAxis
              dataKey="year"
              tick={{ fill: '#999', fontSize: 12 }}
              axisLine={{ stroke: '#2a2a2a' }}
              tickLine={false}
              label={{
                value: 'Year',
                position: 'insideBottom',
                offset: -2,
                fill: '#666',
                fontSize: 12,
              }}
            />
            <YAxis
              tick={{ fill: '#999', fontSize: 12 }}
              axisLine={{ stroke: '#2a2a2a' }}
              tickLine={false}
              tickFormatter={(v) => `$${v.toFixed(0)}M`}
              width={80}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine y={0} stroke="#2a2a2a" strokeWidth={1} />
            <Bar
              dataKey="After-Tax FCF"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={
                    entry['After-Tax FCF'] >= 0 ? '#22c55e' : '#ef4444'
                  }
                  fillOpacity={0.85}
                />
              ))}
            </Bar>
            <Line
              type="monotone"
              dataKey="Cumulative CF"
              stroke="#D4AF37"
              strokeWidth={2.5}
              dot={{ fill: '#D4AF37', r: 3, strokeWidth: 0 }}
              activeDot={{ fill: '#F0D060', r: 5, strokeWidth: 0 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
