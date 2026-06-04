import { useNavigate } from 'react-router-dom';
import AssessmentLogicFlow from '../components/AssessmentLogicFlow';
import { exportReactFlowDiagram } from '../utils/flowExport';
import { LOGIC_FLOW_NODES } from '../components/AssessmentLogicFlow';

export default function FlowchartPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="border-b border-slate-200 bg-white px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Tool Logic Reference</h1>
          <p className="text-xs text-slate-600 mt-0.5">High-level assessment flow (not personalized)</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => exportReactFlowDiagram('flowchart-container', LOGIC_FLOW_NODES, 'tool-logic.png', 'png')}
            className="px-4 py-2 rounded-lg border border-cyan-300 text-sm text-cyan-800 hover:bg-cyan-50"
          >
            Save PNG
          </button>
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm">
            Back
          </button>
        </div>
      </header>
      <AssessmentLogicFlow elementId="flowchart-container" height="calc(100vh - 80px)" />
    </div>
  );
}
