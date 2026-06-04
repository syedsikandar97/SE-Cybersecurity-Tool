interface Props {
  answered: number;
  total: number;
  module: string;
}

export default function ProgressBar({ answered, total, module }: Props) {
  const pct = total === 0 ? 0 : Math.round((answered / total) * 100);
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1.5 text-xs text-slate-600">
        <span className="font-semibold tracking-wide uppercase">{module}</span>
        <span>{answered} / {total} questions</span>
      </div>
      <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bg-cyan-600 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
