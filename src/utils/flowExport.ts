import { toPng, toJpeg, toSvg } from 'html-to-image';
import type { Node } from '@xyflow/react';

const LIGHT_BG = '#ffffff';

function parseSize(value: string | number | undefined, fallback: number): number {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : fallback;
  }
  return fallback;
}

/** Tight bounds around diagram nodes so exports are not padded with empty page area */
export function getDiagramBounds(nodes: Node[], padding = 48) {
  if (nodes.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    const w = parseSize(node.measured?.width ?? node.width ?? node.style?.width, 220);
    const h = parseSize(node.measured?.height ?? node.height ?? node.style?.height, 80);
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + w);
    maxY = Math.max(maxY, node.position.y + h);
  }

  return {
    x: Math.max(0, minX - padding),
    y: Math.max(0, minY - padding),
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };
}

export function computeDiagramDimensions(nodes: Node[], padding = 48): { width: number; height: number } {
  const bounds = getDiagramBounds(nodes, padding);
  if (!bounds) return { width: 960, height: 480 };
  return {
    width: Math.ceil(bounds.width),
    height: Math.ceil(bounds.height),
  };
}

export async function exportReactFlowDiagram(
  elementId: string,
  nodes: Node[],
  filename: string,
  format: 'png' | 'jpeg' | 'svg' = 'png',
  scale = 2,
): Promise<void> {
  const el = document.getElementById(elementId);
  if (!el) return;

  const viewport = el.querySelector('.react-flow__viewport') as HTMLElement | null;
  const captureEl = viewport ?? el;
  const bounds = getDiagramBounds(nodes);
  if (!bounds) return;

  const options = {
    backgroundColor: LIGHT_BG,
    width: Math.round(bounds.width * scale),
    height: Math.round(bounds.height * scale),
    style: {
      width: `${bounds.width}px`,
      height: `${bounds.height}px`,
      transform: `translate(${-bounds.x}px, ${-bounds.y}px)`,
      transformOrigin: 'top left',
    },
    filter: (node: HTMLElement) => {
      const cls = node.classList;
      if (!cls) return true;
      return !cls.contains('react-flow__minimap') && !cls.contains('react-flow__controls');
    },
  };

  let dataUrl: string;
  if (format === 'svg') {
    dataUrl = await toSvg(captureEl, { ...options, skipFonts: true });
  } else if (format === 'jpeg') {
    dataUrl = await toJpeg(captureEl, { ...options, quality: 0.95 });
  } else {
    dataUrl = await toPng(captureEl, options);
  }

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

export async function exportElementLight(
  elementId: string,
  filename: string,
  format: 'png' | 'jpeg' = 'png',
) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const options = { backgroundColor: LIGHT_BG, scale: 2, logging: false };
  const dataUrl = format === 'jpeg'
    ? await toJpeg(el, { ...options, quality: 0.92 })
    : await toPng(el, options);
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
}
