import { CategoryReview } from '../engine/types';
import { Module } from '../engine/types';

const LABELS: Record<Module, string> = {
  GENERAL: 'General Overall Review',
  RETAIL: 'Retail Overall Review',
  SOFTWARE: 'Software House Overall Review',
  FACTORY: 'Factory Overall Review',
};

interface Props {
  module: Module;
  value: CategoryReview;
  onChange: (v: CategoryReview) => void;
  onContinue: () => void;
}

const fieldCls =
  'w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-cyan-500/30 outline-none';

export default function CategoryReviewForm({ module, value, onChange, onContinue }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{LABELS[module]}</h2>
        <p className="text-sm text-slate-600">Optional expert notes for this category before continuing.</p>
        <textarea
          className={`${fieldCls} min-h-[80px]`}
          placeholder="Overall review for this category"
          value={value.overallReview ?? ''}
          onChange={e => onChange({ ...value, overallReview: e.target.value })}
        />
        <textarea
          className={fieldCls}
          placeholder="Comments"
          value={value.comments ?? ''}
          onChange={e => onChange({ ...value, comments: e.target.value })}
          rows={2}
        />
        <textarea
          className={fieldCls}
          placeholder="Suggestions"
          value={value.suggestions ?? ''}
          onChange={e => onChange({ ...value, suggestions: e.target.value })}
          rows={2}
        />
        <button
          type="button"
          onClick={onContinue}
          className="w-full py-3 rounded-xl bg-cyan-600 text-white font-semibold hover:bg-cyan-500"
        >
          Continue to next section →
        </button>
      </div>
    </div>
  );
}
