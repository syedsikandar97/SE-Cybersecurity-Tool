import {
  ReactFlow, Background, Controls,
  Node, Edge, MarkerType, Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const C = {
  start:    { bg: '#ecfeff', border: '#0891b2', text: '#0e7490' },
  general:  { bg: '#eff6ff', border: '#3b82f6', text: '#1e40af' },
  sector:   { bg: '#f5f3ff', border: '#8b5cf6', text: '#5b21b6' },
  flag:     { bg: '#fff7ed', border: '#f97316', text: '#9a3412' },
  done:     { bg: '#f0fdf4', border: '#22c55e', text: '#166534' },
};

const node = (
  id: string, label: string, x: number, y: number,
  style: { bg: string; border: string; text: string },
  extra: Partial<Node> = {},
): Node => ({
  id, position: { x, y },
  data: { label },
  sourcePosition: Position.Bottom,
  targetPosition: Position.Top,
  style: {
    background: style.bg, color: style.text,
    border: `2px solid ${style.border}`, borderRadius: 10,
    padding: '8px 12px', fontSize: 10, fontWeight: 600,
    maxWidth: 200, textAlign: 'center' as const,
  },
  ...extra,
});

const edge = (
  id: string, src: string, tgt: string,
  color = '#94a3b8', label = '', dashed = false,
): Edge => ({
  id, source: src, target: tgt,
  label, labelStyle: { fill: '#64748b', fontSize: 9 },
  markerEnd: { type: MarkerType.ArrowClosed, color },
  style: { stroke: color, strokeWidth: 1.5, strokeDasharray: dashed ? '5 3' : undefined },
});

export const LOGIC_FLOW_NODES: Node[] = [
  node('start', 'Start Assessment', 400, 0, C.start),
  node('intro', 'Introduction\nSE / Expert mode', 400, 90, C.general),
  node('g_head', 'General Q1–Q12', 400, 200, C.general),
  node('q6', 'Q6 → SOLE_PROPRIETOR flag', 400, 320, C.general),
  node('q12', 'Q12 → NO_BACKUPS flag', 400, 430, C.general),
  node('sector', 'Sector branch', 400, 540, C.sector),
  node('score', 'Applicable-question scoring\nearned / available marks', 400, 660, C.general),
  node('results', 'Posture Report + Flowchart', 400, 780, C.done),
];

export const LOGIC_FLOW_EDGES: Edge[] = [
  edge('e1', 'start', 'intro', '#0891b2'),
  edge('e2', 'intro', 'g_head', '#3b82f6'),
  edge('e3', 'g_head', 'q6', '#3b82f6'),
  edge('e4', 'q6', 'q12', '#3b82f6'),
  edge('e5', 'q12', 'sector', '#8b5cf6'),
  edge('e6', 'sector', 'score', '#3b82f6'),
  edge('e7', 'score', 'results', '#22c55e'),
];

interface Props {
  elementId?: string;
  height?: number | string;
  showControls?: boolean;
}

export default function AssessmentLogicFlow({
  elementId = 'flowchart-container',
  height = 700,
  showControls = true,
}: Props) {
  return (
    <div id={elementId} style={{ width: '100%', height, minHeight: height, background: '#fff' }}>
      <ReactFlow
        nodes={LOGIC_FLOW_NODES}
        edges={LOGIC_FLOW_EDGES}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#e2e8f0" gap={20} />
        {showControls && <Controls />}
      </ReactFlow>
    </div>
  );
}
