import { useMemo, useState } from 'react';
import { ReactFlow, Background, Controls, MarkerType, Node, Edge, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FinalReport } from '../engine/types';
import { sortBySeverity } from '../engine/assessmentEngine';
import { exportReactFlowDiagram, computeDiagramDimensions } from '../utils/flowExport';

const SEV_STYLE: Record<string, { border: string; bg: string }> = {
  HIGH_CRITICAL: { border: '#dc2626', bg: '#fef2f2' },
  MODERATE: { border: '#ea580c', bg: '#fff7ed' },
  LOW: { border: '#2563eb', bg: '#eff6ff' },
};

export function layoutRoadmap(report: FinalReport): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const items = sortBySeverity(report.immediateActionables);
  const NODE_H = 88;
  const NODE_W = 260;
  const GAP_Y = 24;
  const cols = [
    { key: 'HIGH_CRITICAL', label: 'HIGH / CRITICAL', x: 40, items: items.filter(a => a.severity === 'HIGH_CRITICAL') },
    { key: 'MODERATE', label: 'MODERATE', x: 40 + NODE_W + 40, items: items.filter(a => a.severity === 'MODERATE') },
    { key: 'LOW', label: 'LOW', x: 40 + (NODE_W + 40) * 2, items: items.filter(a => a.severity === 'LOW') },
  ];

  nodes.push({
    id: 'root',
    position: { x: 40 + NODE_W + 20, y: 0 },
    data: { label: `Implementation Roadmap · Tier ${report.tier}` },
    sourcePosition: Position.Bottom,
    targetPosition: Position.Top,
    style: {
      background: '#ecfeff', color: '#0e7490', border: '2px solid #0891b2',
      borderRadius: 10, padding: '10px 16px', fontWeight: 700, fontSize: 12, width: NODE_W + 40,
      textAlign: 'center',
    },
  });

  let maxColH = 100;
  cols.forEach(col => {
    if (col.items.length === 0) return;
    const colId = `hdr-${col.key}`;
    nodes.push({
      id: colId,
      position: { x: col.x, y: 70 },
      data: { label: col.label },
      style: {
        background: SEV_STYLE[col.key]?.bg ?? '#f8fafc',
        color: '#0f172a',
        border: `2px solid ${SEV_STYLE[col.key]?.border ?? '#94a3b8'}`,
        borderRadius: 8, padding: '6px 12px', fontWeight: 700, fontSize: 11, width: NODE_W,
        textAlign: 'center',
      },
    });
    edges.push({
      id: `e-root-${colId}`, source: 'root', target: colId,
      markerEnd: { type: MarkerType.ArrowClosed, color: SEV_STYLE[col.key]?.border },
      style: { stroke: SEV_STYLE[col.key]?.border, strokeWidth: 1.5 },
    });

    col.items.forEach((a, i) => {
      const nId = `a-${a.id}`;
      const y = 130 + i * (NODE_H + GAP_Y);
      maxColH = Math.max(maxColH, y + NODE_H);
      const desc = a.description.length > 72 ? a.description.slice(0, 71) + '…' : a.description;
      nodes.push({
        id: nId,
        position: { x: col.x, y },
        data: { label: `[${a.id}]\n${desc}` },
        style: {
          background: '#ffffff',
          color: '#1e293b',
          border: `1.5px solid ${SEV_STYLE[a.severity]?.border ?? '#94a3b8'}`,
          borderRadius: 8,
          padding: '8px 10px',
          fontSize: 10,
          width: NODE_W,
          lineHeight: 1.35,
          whiteSpace: 'pre-wrap',
        },
      });
      edges.push({
        id: `e-${colId}-${nId}`, source: colId, target: nId,
        markerEnd: { type: MarkerType.ArrowClosed, color: SEV_STYLE[a.severity]?.border },
        style: { stroke: SEV_STYLE[a.severity]?.border, strokeWidth: 1.2 },
      });
      if (i > 0) {
        const prevId = `a-${col.items[i - 1].id}`;
        edges.push({
          id: `e-chain-${col.key}-${i}`, source: prevId, target: nId,
          markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
          style: { stroke: '#cbd5e1', strokeWidth: 1 },
        });
      }
    });
  });

  return { nodes, edges };
}

interface Props {
  report: FinalReport;
  elementId: string;
  prefix?: string;
}

export default function RoadmapFlow({ report, elementId, prefix }: Props) {
  const { nodes, edges } = useMemo(() => layoutRoadmap(report), [report]);
  const dimensions = useMemo(() => computeDiagramDimensions(nodes), [nodes]);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (format: 'png' | 'jpeg') => {
    setExporting(true);
    try {
      await exportReactFlowDiagram(
        elementId,
        nodes,
        `roadmap-${prefix || 'se'}.${format === 'jpeg' ? 'jpg' : 'png'}`,
        format,
        2
      );
    } finally {
      setExporting(false);
    }
  };

  if (report.immediateActionables.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-8 text-center border border-dashed border-slate-300 rounded-xl">
        No immediate actionables — roadmap not required.
      </p>
    );
  }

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
        className="rounded-xl border border-slate-200 bg-white"
        style={{ width: dimensions.width, height: dimensions.height, minWidth: '100%' }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          proOptions={{ hideAttribution: true }}
          minZoom={0.25}
          maxZoom={1.5}
        >
          <Background color="#f1f5f9" gap={16} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
}
