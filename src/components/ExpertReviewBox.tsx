import { ExpertReviewFields } from '../engine/types';

interface Props {
  value: ExpertReviewFields;
  onChange: (v: ExpertReviewFields) => void;
  readOnly?: boolean;
}

const fieldCls =
  'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 bg-white placeholder-slate-400 focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500 outline-none';

export default function ExpertReviewBox({ value, onChange, readOnly }: Props) {
  if (readOnly) {
    const has = value.comments || value.suggestions || value.observations;
    if (!has) return null;
    return (
      <div className="rounded-lg border border-purple-200 bg-purple-50 p-3 text-xs text-slate-700 space-y-1">
        {value.comments && <p><strong>Comments:</strong> {value.comments}</p>}
        {value.suggestions && <p><strong>Suggestions:</strong> {value.suggestions}</p>}
        {value.observations && <p><strong>Observations:</strong> {value.observations}</p>}
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-purple-200 bg-purple-50/40 p-4 space-y-3">
      <p className="text-xs font-bold text-purple-700 uppercase tracking-wider">Expert Review (optional)</p>
      <textarea
        placeholder="Expert comments"
        value={value.comments ?? ''}
        onChange={e => onChange({ ...value, comments: e.target.value })}
        className={`${fieldCls} min-h-[60px]`}
        rows={2}
      />
      <textarea
        placeholder="Suggestions"
        value={value.suggestions ?? ''}
        onChange={e => onChange({ ...value, suggestions: e.target.value })}
        className={`${fieldCls} min-h-[50px]`}
        rows={2}
      />
      <textarea
        placeholder="Observations"
        value={value.observations ?? ''}
        onChange={e => onChange({ ...value, observations: e.target.value })}
        className={`${fieldCls} min-h-[50px]`}
        rows={2}
      />
    </div>
  );
}
