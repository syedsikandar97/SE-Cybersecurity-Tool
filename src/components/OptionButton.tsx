import { OptionModel, OptionLabel } from '../engine/types';

interface Props {
  option: OptionModel;
  selected: boolean;
  onSelect: (label: OptionLabel) => void;
  isMultiSelect?: boolean;
  disabled?: boolean;
  showPoints?: boolean;
}

const pointsBadge: Record<number, string> = {
  10: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  6:  'bg-amber-100 text-amber-800 border-amber-300',
  5:  'bg-amber-100 text-amber-800 border-amber-300',
  4:  'bg-amber-100 text-amber-800 border-amber-300',
  3:  'bg-orange-100 text-orange-800 border-orange-300',
  2:  'bg-orange-100 text-orange-800 border-orange-300',
  1:  'bg-red-100 text-red-800 border-red-300',
  0:  'bg-red-100 text-red-800 border-red-300',
};

export default function OptionButton({ option, selected, onSelect, isMultiSelect, disabled, showPoints = false }: Props) {
  const badge = pointsBadge[option.points] ?? pointsBadge[0];

  return (
    <button
      type="button"
      onClick={() => !disabled && onSelect(option.label)}
      disabled={disabled}
      className={`
        w-full text-left p-4 rounded-xl border transition-all duration-200 group
        flex items-start gap-4
        ${selected
          ? 'border-cyan-500 bg-cyan-50 shadow-sm'
          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-100' : 'cursor-pointer'}
      `}
    >
      {isMultiSelect ? (
        <div className={`flex-shrink-0 w-5 h-5 mt-0.5 rounded border-2 flex items-center justify-center
          ${selected ? 'border-cyan-600 bg-cyan-600' : 'border-slate-300'}`}>
          {selected && (
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </div>
      ) : (
        <div className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold
          ${selected ? 'border-cyan-600 bg-cyan-600 text-white' : 'border-slate-300 text-slate-600'}`}>
          {option.label}
        </div>
      )}

      {isMultiSelect && (
        <span className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5
          ${selected ? 'bg-cyan-100 text-cyan-800' : 'bg-slate-100 text-slate-600'}`}>
          {option.label}
        </span>
      )}

      <span className={`flex-1 text-sm leading-relaxed mt-0.5 ${selected ? 'text-slate-900' : 'text-slate-700'}`}>
        {option.text}
      </span>

      {showPoints && (
        <span className={`flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full border mt-0.5 ${badge}`}>
          {option.points} pts
        </span>
      )}
    </button>
  );
}
