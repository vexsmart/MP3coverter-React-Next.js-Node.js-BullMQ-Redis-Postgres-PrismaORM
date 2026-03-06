"use client";

interface ProgressBarProps {
  value: number;
  max?: number;
  label?: string;
  showPercentage?: boolean;
  size?: "sm" | "md" | "lg";
  animated?: boolean;
}

const sizes = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-4",
};

export function ProgressBar({
  value,
  max = 100,
  label,
  showPercentage = true,
  size = "md",
  animated = true,
}: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="flex flex-col gap-1.5">
      {(label || showPercentage) && (
        <div className="flex items-center justify-between text-sm">
          {label && <span className="text-text-secondary">{label}</span>}
          {showPercentage && (
            <span className="text-accent font-mono font-medium text-xs">
              {Math.round(percent)}%
            </span>
          )}
        </div>
      )}
      <div
        className={`w-full bg-bg-input rounded-full overflow-hidden ${sizes[size]}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            animated && percent < 100 && percent > 0
              ? "bg-gradient-to-r from-accent to-accent-hover"
              : percent >= 100
              ? "bg-success"
              : "bg-accent"
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
