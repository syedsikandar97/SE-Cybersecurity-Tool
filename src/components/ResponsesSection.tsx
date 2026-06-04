import { QuestionResponseRecord } from '../engine/types';
import { MARKS_PER_QUESTION } from '../engine/scoringUtils';

interface Props {
  responses: QuestionResponseRecord[];
}

export default function ResponsesSection({ responses }: Props) {
  if (responses.length === 0) {
    return <p className="text-sm text-slate-500">No responses recorded.</p>;
  }

  return (
    <div className="space-y-2">
      {responses.map(r => (
        <div
          key={`${r.module}-${r.questionId}`}
          className={`rounded-lg border px-4 py-3 ${
            r.status === 'skipped'
              ? 'bg-amber-50 border-amber-200'
              : 'bg-white border-slate-200'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="text-xs font-mono text-slate-500">{r.module} · Q{r.questionId}</span>
              <h4 className="text-sm font-semibold text-slate-900">{r.title}</h4>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
              r.status === 'skipped' ? 'bg-amber-200 text-amber-900' : 'bg-emerald-100 text-emerald-800'
            }`}>
              {r.status === 'skipped' ? 'Skipped' : `${r.pointsEarned} / ${r.maxMarks || MARKS_PER_QUESTION} pts`}
            </span>
          </div>
          {r.status === 'skipped' ? (
            <div className="mt-2 text-xs text-slate-600 space-y-1">
              <p><strong>Reason:</strong> {r.skipReason}</p>
              {r.triggeredBy && <p><strong>Triggered by:</strong> {r.triggeredBy}</p>}
            </div>
          ) : (
            <p className="mt-2 text-xs text-slate-700 leading-relaxed">{r.selectedText}</p>
          )}
        </div>
      ))}
    </div>
  );
}
