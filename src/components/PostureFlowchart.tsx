import { useMemo, useState } from 'react';
import { ReactFlow, Background, Controls, MarkerType, Node, Edge, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FinalReport } from '../engine/types';
import { ALL_ACTIONABLES } from '../data/actionables';
import { exportReactFlowDiagram, computeDiagramDimensions } from '../utils/flowExport';

const LIGHT_NODE = {
  background: '#ffffff',
  color: '#0f172a',
  border: '2px solid #94a3b8',
  borderRadius: 8,
  padding: '8px 12px',
  fontSize: 10,
  fontWeight: 600,
  maxWidth: 220,
  textAlign: 'center' as const,
};

function wrap(text: string, max = 42): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + '…';
}

export function buildPostureFlowGraph(report: FinalReport): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  let y = 0;
  const colQ = 80;
  const colA = 360;
  const colAct = 640;

  const add = (id: string, label: string, x: number, yPos: number, style?: Record<string, string | number>) => {
    nodes.push({
      id,
      position: { x, y: yPos },
      data: { label },
      sourcePosition: Position.Bottom,
      targetPosition: Position.Top,
      style: { ...LIGHT_NODE, ...style },
    });
  };

  add('start', 'Assessment Start', colQ, y, { border: '2px solid #0891b2', background: '#ecfeff' });
  y += 90;
  let prev = 'start';

  for (const r of report.responses) {
    const qN = `q-${r.module}-${r.questionId}`;
    add(qN, `Q${r.questionId}: ${wrap(r.title)}`, colQ, y);
    edges.push({
      id: `e-${prev}-${qN}`, source: prev, target: qN,
      markerEnd: { type: MarkerType.ArrowClosed, color: '#64748b' },
      style: { stroke: '#64748b', strokeWidth: 1.5 },
    });
    prev = qN;
    y += 85;

    if (r.status === 'skipped') {
      const sN = `skip-${qN}`;
      add(sN, `Skipped\n${wrap(r.skipReason ?? '', 36)}`, colA, y - 85, { border: '2px dashed #d97706', background: '#fffbeb' });
      edges.push({
        id: `e-${qN}-${sN}`, source: qN, target: sN,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#d97706' },
        style: { stroke: '#d97706', strokeWidth: 1.5, strokeDasharray: '4 3' },
      });
      continue;
    }

    const aN = `ans-${qN}`;
    add(aN, wrap(r.selectedText ?? 'Answer', 50), colA, y - 85, {
      border: r.pointsEarned >= 10 ? '2px solid #16a34a' : r.pointsEarned > 0 ? '2px solid #ca8a04' : '2px solid #dc2626',
      background: '#f8fafc',
    });
    edges.push({
      id: `e-${qN}-${aN}`, source: qN, target: aN,
      markerEnd: { type: MarkerType.ArrowClosed, color: '#334155' },
      style: { stroke: '#334155', strokeWidth: 1.5 },
    });

    const ids = r.triggeredActionableIds ?? [];
    ids.forEach((aid, i) => {
      const act = ALL_ACTIONABLES[aid];
      if (!act) return;
      const actN = `act-${qN}-${aid}`;
      add(actN, `[${aid}] ${wrap(act.description, 38)}\n${act.severity}`, colAct, y - 85 + i * 75, {
        border: act.severity === 'HIGH_CRITICAL' ? '2px solid #dc2626' : act.severity === 'MODERATE' ? '2px solid #ea580c' : '2px solid #2563eb',
        background: '#fff',
      });
      edges.push({
        id: `e-${aN}-${actN}`, source: aN, target: actN,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#dc2626' },
        style: { stroke: '#dc2626', strokeWidth: 1.2 },
        label: 'Actionable',
        labelStyle: { fontSize: 8, fill: '#64748b' },
      });
    });

    if (r.futureGroupId) {
      const g = report.futureCapabilityGroups.find(x => x.id === r.futureGroupId);
      if (g) {
        const gN = `future-${r.futureGroupId}`;
        add(gN, `Future: ${wrap(g.missingCapability, 30)}`, colAct, y, { border: '2px solid #7c3aed', background: '#f5f3ff' });
        edges.push({
          id: `e-${aN}-${gN}`, source: aN, target: gN,
          markerEnd: { type: MarkerType.ArrowClosed, color: '#7c3aed' },
          style: { stroke: '#7c3aed', strokeWidth: 1.5 },
          label: 'Future Plan',
          labelStyle: { fontSize: 8, fill: '#7c3aed' },
        });
      }
    }
  }

  add('end', 'Posture Report', colQ, y + 40, { border: '2px solid #16a34a', background: '#f0fdf4' });
  edges.push({
    id: `e-${prev}-end`, source: prev, target: 'end',
    markerEnd: { type: MarkerType.ArrowClosed, color: '#16a34a' },
    style: { stroke: '#16a34a', strokeWidth: 2 },
  });

  return { nodes, edges };
}

interface Props {
  report: FinalReport;
  elementId: string;
  prefix?: string;
}

export default function PostureFlowchart({ report, elementId, prefix }: Props) {
  const { nodes, edges } = useMemo(() => buildPostureFlowGraph(report), [report]);
  const dimensions = useMemo(() => computeDiagramDimensions(nodes), [nodes]);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (format: 'png' | 'jpeg') => {
    setExporting(true);
    try {
      await exportReactFlowDiagram(
        elementId,
        nodes,
        `posture-flow-${prefix || 'se'}.${format === 'jpeg' ? 'jpg' : 'png'}`,
        format,
        2
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-2 mb-3">
        <button
          type="button"
          disabled={exporting}
          onClick={() => handleExport('png')}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          {exporting ? 'Exporting...' : 'Export PNG'}
        </button>
        <button
          type="button"
          disabled={exporting}
          onClick={() => handleExport('jpeg')}
          className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          {exporting ? 'Exporting...' : 'Export JPG'}
        </button>
      </div>
      <div
        id={elementId}
        className="rounded-xl border border-slate-200 bg-white overflow-hidden"
        style={{ width: dimensions.width, height: dimensions.height, minWidth: '100%' }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          proOptions={{ hideAttribution: true }}
          minZoom={0.15}
          maxZoom={1.5}
        >
          <Background color="#e2e8f0" gap={20} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}
