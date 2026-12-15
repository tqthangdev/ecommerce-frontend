"use client";

type Props = {
  min?: number;
  max?: number;
  step?: number;
  value: { min: number; max: number };
  onChange: (min: number, max: number) => void;
};

const formatPrice = (value: number) => value.toLocaleString("vi-VN");

export default function PriceRangeBar({
  min = 0,
  max = 50_000_000,
  step = 1_000_000,
  value,
  onChange,
}: Props) {
  const minVal = value.min;
  const maxVal = value.max;

  function handleMinChange(value: number) {
    onChange(Math.min(value, maxVal - step), maxVal);
  }

  function handleMaxChange(value: number) {
    onChange(minVal, Math.max(value, minVal + step));
  }

  const minPercent = (minVal / max) * 100;
  const maxPercent = (maxVal / max) * 100;

  const rangeInputClass = [
    "pointer-events-none absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent",
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none",
    "[&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full",
    "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[var(--primary)]",
    "[&::-webkit-slider-thumb]:bg-[var(--surface)] [&::-webkit-slider-thumb]:shadow",
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4",
    "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2",
    "[&::-moz-range-thumb]:border-[var(--primary)] [&::-moz-range-thumb]:bg-[var(--surface)]",
    "[&::-moz-range-thumb]:shadow",
  ].join(" ");

  return (
    <div className="space-y-3">
      <div className="relative h-2 rounded-full bg-[var(--surface-muted)]">
        <div
          className="absolute h-full rounded-full bg-[var(--primary)]"
          style={{
            left: `${minPercent}%`,
            width: `${maxPercent - minPercent}%`,
          }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          onChange={(e) => handleMinChange(Number(e.target.value))}
          aria-label="Minimum price"
          className={rangeInputClass}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          onChange={(e) => handleMaxChange(Number(e.target.value))}
          aria-label="Maximum price"
          className={rangeInputClass}
        />
      </div>

      <div className="flex justify-between gap-2 text-xs tabular-nums text-[var(--foreground-muted)]">
        <span>{formatPrice(minVal)} đ</span>
        <span>{formatPrice(maxVal)} đ</span>
      </div>
    </div>
  );
}
