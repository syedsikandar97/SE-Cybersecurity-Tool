import { FutureCapabilityGroup } from '../engine/types';
import ActionableCard from './ActionableCard';

interface Props {
  groups: FutureCapabilityGroup[];
}

export default function FutureCapabilityGroups({ groups }: Props) {
  if (groups.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-6 text-center border border-dashed border-slate-300 rounded-xl bg-slate-50">
        No future capability gaps identified.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map(group => (
        <section
          key={group.id}
          className="rounded-xl border-2 border-violet-200 bg-violet-50/50 overflow-hidden"
        >
          <header className="px-5 py-4 border-b border-violet-200 bg-white">
            <p className="text-xs font-bold text-violet-600 uppercase tracking-widest">Missing Capability</p>
            <h3 className="text-lg font-bold text-slate-900 mt-1">{group.missingCapability}</h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">{group.whySkipped}</p>
            <div className="mt-3 text-xs text-slate-500 space-y-1">
              <p><span className="font-semibold text-slate-700">Trigger:</span> Q{group.triggerQuestionId} — {group.triggerQuestionTitle}</p>
              <p><span className="font-semibold text-slate-700">Selected:</span> {group.triggerAnswerLabel}) {group.triggerAnswerText}</p>
              {group.futureNote && (
                <p className="text-violet-700 font-medium mt-2">{group.futureNote}</p>
              )}
            </div>
          </header>
          <div className="px-5 py-4 space-y-3 bg-white/80">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Recommended Future Controls</p>
            {group.controls.map((c, i) => (
              <ActionableCard key={c.id} item={c} index={i} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
