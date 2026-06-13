import { getProgressColor } from '../../utils/helpers';

export default function ProgressBar({ progress = 0, size = 'md', showLabel = true }) {
  const pct = Math.min(100, Math.max(0, progress));
  const heights = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' };
  const color = getProgressColor(pct);

  return (
    <div className="w-full">
      <div className={`w-full bg-slate-200 rounded-full ${heights[size]} overflow-hidden`}>
        <div
          className={`${heights[size]} rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-slate-500 mt-0.5 block text-right">{pct}%</span>
      )}
    </div>
  );
}
