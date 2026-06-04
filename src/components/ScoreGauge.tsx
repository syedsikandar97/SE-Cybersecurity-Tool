import { getPercentageSlab } from '../engine/scoringUtils';

interface Props {
  percentage: number;
  tier: number;
  earnedMarks: number;
  maxMarks: number;
}

const tierColors  = ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0891b2'];
const tierLabels  = ['Critical Risk', 'High Risk', 'Moderate Risk', 'Managed / Developing', 'Optimized / Proactive'];
const tierBorders = ['border-red-300', 'border-orange-300', 'border-yellow-400', 'border-green-300', 'border-cyan-400'];
const tierBgs     = ['bg-red-50', 'bg-orange-50', 'bg-yellow-50', 'bg-green-50', 'bg-cyan-50'];

export default function ScoreGauge({ percentage, tier, earnedMarks, maxMarks }: Props) {
  const color  = tierColors[tier - 1]  ?? '#0891b2';
  const label  = tierLabels[tier - 1]  ?? '';
  const border = tierBorders[tier - 1] ?? 'border-cyan-300';
  const bg     = tierBgs[tier - 1]     ?? 'bg-cyan-50';
  const slab   = getPercentageSlab(percentage);

  const R = 80;
  const cx = 110;
  const cy = 110;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const arcX = (a: number) => cx + R * Math.cos(toRad(a));
  const arcY = (a: number) => cy + R * Math.sin(toRad(a));
  const startA = -180;
  const endA = 0;
  const sweepA = (percentage / 100) * (endA - startA);
  const fgEnd = startA + sweepA;
  const largeArc = sweepA > 180 ? 1 : 0;
  const bgPath = `M ${arcX(startA)} ${arcY(startA)} A ${R} ${R} 0 0 1 ${arcX(endA)} ${arcY(endA)}`;
  const fgPath = percentage > 0
    ? `M ${arcX(startA)} ${arcY(startA)} A ${R} ${R} 0 ${largeArc} 1 ${arcX(fgEnd)} ${arcY(fgEnd)}`
    : '';

  return (
    <div className={`rounded-2xl border-2 ${border} ${bg} p-6 flex flex-col sm:flex-row items-center gap-6`}>
      <svg width="220" height="120" viewBox="0 0 220 120" className="flex-shrink-0">
        <path d={bgPath} fill="none" stroke="#e2e8f0" strokeWidth="14" strokeLinecap="round" />
        {fgPath && <path d={fgPath} fill="none" stroke={color} strokeWidth="14" strokeLinecap="round" />}
        <text x={cx} y={cy - 6} textAnchor="middle" fill="#0f172a" fontSize="20" fontWeight="800">
          {slab}
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" fill={color} fontSize="13" fontWeight="700">
          Tier {tier}
        </text>
      </svg>
      <div className="text-center sm:text-left flex-1 min-w-0">
        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Maturity Tier</p>
        <p className="text-xl font-bold mt-1 break-words" style={{ color }}>{label}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
            <p className="text-xs text-slate-500">Earned Marks</p>
            <p className="font-bold text-slate-900">{earnedMarks}</p>
          </div>
          <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
            <p className="text-xs text-slate-500">Available Marks</p>
            <p className="font-bold text-slate-900">{maxMarks}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
