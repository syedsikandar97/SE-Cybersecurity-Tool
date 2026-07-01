import { ActionableItem } from '../engine/types';

interface Props {
  item: ActionableItem;
  index: number;
  showDetails?: boolean;
}

const severityConfig = {
  HIGH_CRITICAL: { label: 'HIGH / CRITICAL', cls: 'bg-red-100 border-red-400 text-red-800', dot: 'bg-red-500' },
  MODERATE:      { label: 'MODERATE',        cls: 'bg-orange-100 border-orange-400 text-orange-800', dot: 'bg-orange-500' },
  LOW:           { label: 'LOW',             cls: 'bg-blue-100 border-blue-400 text-blue-800', dot: 'bg-blue-500' },
};

export default function ActionableCard({ item, index, showDetails = false }: Props) {
  const config = severityConfig[item.severity] ?? severityConfig.LOW;

  return (
    <div className="p-4 rounded-xl border-2 border-slate-200 bg-white shadow-sm space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {showDetails && <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${config.dot}`} />}
        {showDetails && (
          <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${config.cls}`}>
            {config.label}
          </span>
        )}
        {showDetails && <span className="text-xs text-slate-500 font-mono font-semibold">{item.id}</span>}
        <span className={`text-xs text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md ${showDetails ? '' : 'ml-0'}`}>
          {item.cost}
        </span>
        <span className="text-xs text-slate-400 font-mono ml-auto">#{index + 1}</span>
      </div>
      <p className="text-sm text-slate-800 leading-relaxed font-medium">{item.description}</p>
      {showDetails && (
        <div className="grid sm:grid-cols-2 gap-2 pt-2 border-t border-slate-100">
          <div className="rounded-lg bg-cyan-50 border-2 border-cyan-300 px-3 py-2.5">
            <p className="text-[10px] font-bold text-cyan-700 uppercase tracking-widest mb-1">NIST / ISO Mapping</p>
            <p className="text-sm font-bold text-cyan-900 font-mono leading-snug">{item.nistMapping}</p>
          </div>
          <div className="rounded-lg bg-violet-50 border-2 border-violet-300 px-3 py-2.5">
            <p className="text-[10px] font-bold text-violet-700 uppercase tracking-widest mb-1">Resilience Metric</p>
            <p className="text-sm font-bold text-violet-900 leading-snug">{item.resilienceMetric}</p>
          </div>
        </div>
      )}
    </div>
  );
}
