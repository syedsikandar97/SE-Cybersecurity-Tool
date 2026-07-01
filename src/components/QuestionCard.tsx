import { QuestionModel, OptionLabel } from '../engine/types';
import OptionButton from './OptionButton';

interface Props {
  question: QuestionModel;
  selected: OptionLabel | OptionLabel[] | undefined;
  onSelect: (label: OptionLabel) => void;
  questionNumber: number;
  totalVisible: number;
  disabled?: boolean;
  showDetails?: boolean;
}

const phaseColors: Record<string, string> = {
  'IDENTIFY (ID)':  'text-blue-400   bg-blue-500/10  border-blue-500/30',
  'PROTECT (PR)':   'text-purple-400 bg-purple-500/10 border-purple-500/30',
  'DETECT (DE)':    'text-amber-400  bg-amber-500/10  border-amber-500/40',
  'RESPOND (RS)':   'text-orange-400 bg-orange-500/10 border-orange-500/30',
  'RECOVER (RC)':   'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
};

export default function QuestionCard({
  question, selected, onSelect, questionNumber, totalVisible, disabled, showDetails = false,
}: Props) {
  const phaseClass = phaseColors[question.phase] ?? 'text-slate-400 bg-slate-500/10 border-slate-500/30';
  const selectedArr = Array.isArray(selected) ? selected : selected ? [selected] : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {showDetails && (
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${phaseClass}`}>
            {question.phase}
          </span>
        )}
        <span className={`text-xs text-slate-500 font-medium ${showDetails ? 'ml-auto' : ''}`}>
          Question {questionNumber} of {totalVisible}
        </span>
      </div>

      <div>
        {showDetails ? (
          <>
            <h2 className="text-xl font-semibold text-slate-900 mb-3 leading-snug">
              {question.title}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">{question.text}</p>
          </>
        ) : (
          <h2 className="text-xl font-semibold text-slate-900 leading-snug">
            {question.text}
          </h2>
        )}
      </div>

      {showDetails && question.isMultiSelect && (
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30">
          <span className="text-amber-400 text-xs">⚠</span>
          <p className="text-xs text-amber-300">
            <strong>Multi-select:</strong> Select all that apply. Your score uses the <strong>lowest</strong> points among selected options (Weakest-Link principle).
          </p>
        </div>
      )}

      {!showDetails && question.isMultiSelect && (
        <p className="text-xs text-slate-500">Select all options that apply to your business.</p>
      )}

      <div className="space-y-3">
        {question.options.map(opt => (
          <OptionButton
            key={opt.label}
            option={opt}
            selected={selectedArr.includes(opt.label)}
            onSelect={onSelect}
            isMultiSelect={question.isMultiSelect}
            disabled={disabled}
            showPoints={showDetails}
          />
        ))}
      </div>
    </div>
  );
}
