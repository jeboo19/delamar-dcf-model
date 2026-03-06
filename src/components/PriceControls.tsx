import { formatCurrencyExact } from '../lib/format';

interface PriceControlsProps {
  goldPrice: number;
  silverPrice: number;
  discountRate: number;
  onGoldPriceChange: (v: number) => void;
  onSilverPriceChange: (v: number) => void;
  onDiscountRateChange: (v: number) => void;
}

interface SliderInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format: (v: number) => string;
  unit?: string;
  color?: string;
}

function SliderInput({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  unit,
  color = 'gold',
}: SliderInputProps) {
  const pct = ((value - min) / (max - min)) * 100;

  const gradientColors: Record<string, string> = {
    gold: '#D4AF37',
    silver: '#C0C0C0',
    blue: '#60a5fa',
  };
  const trackColor = gradientColors[color] || gradientColors.gold;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-text-secondary text-sm font-medium uppercase tracking-wider">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const v = parseFloat(e.target.value);
              if (!isNaN(v) && v >= min && v <= max) onChange(v);
            }}
            className="tabular-nums bg-surface border border-border rounded-lg px-3 py-1.5 text-right text-text-primary text-sm font-semibold w-28 focus:outline-none focus:border-gold/50 transition-colors"
          />
          {unit && <span className="text-text-muted text-sm">{unit}</span>}
        </div>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-1.5 cursor-pointer"
          style={{
            background: `linear-gradient(to right, ${trackColor} 0%, ${trackColor} ${pct}%, #2a2a2a ${pct}%, #2a2a2a 100%)`,
          }}
        />
      </div>
      <div className="flex justify-between text-text-muted text-xs tabular-nums">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}

export default function PriceControls({
  goldPrice,
  silverPrice,
  discountRate,
  onGoldPriceChange,
  onSilverPriceChange,
  onDiscountRateChange,
}: PriceControlsProps) {
  return (
    <div className="bg-surface-raised border border-border rounded-xl p-6">
      <h2 className="text-text-primary text-lg font-semibold mb-6">
        Model Assumptions
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <SliderInput
          label="Gold Price"
          value={goldPrice}
          min={1500}
          max={8000}
          step={50}
          onChange={onGoldPriceChange}
          format={(v) => formatCurrencyExact(v)}
          unit="/oz"
          color="gold"
        />
        <SliderInput
          label="Silver Price"
          value={silverPrice}
          min={15}
          max={150}
          step={1}
          onChange={onSilverPriceChange}
          format={(v) => formatCurrencyExact(v)}
          unit="/oz"
          color="silver"
        />
        <SliderInput
          label="Discount Rate"
          value={discountRate}
          min={0}
          max={15}
          step={0.5}
          onChange={onDiscountRateChange}
          format={(v) => `${v}%`}
          unit="%"
          color="blue"
        />
      </div>
    </div>
  );
}
