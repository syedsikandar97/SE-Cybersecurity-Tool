import { toPng, toJpeg, toSvg } from 'html-to-image';
import { getNodesBounds, getViewportForBounds } from '@xyflow/react';
import type { Node } from '@xyflow/react';

const LIGHT_BG = '#ffffff';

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
  const target = viewport ?? el;

  const bounds = getNodesBounds(nodes);
  const width = Math.max(bounds.width + 80, 800);
  const height = Math.max(bounds.height + 80, 600);
  const transform = getViewportForBounds(bounds, width, height, 0.1, scale, 24);

  const options = {
    backgroundColor: LIGHT_BG,
    width: Math.round(width * scale),
    height: Math.round(height * scale),
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.zoom})`,
    },
    filter: (node: HTMLElement) => {
      const cls = node.classList;
      if (!cls) return true;
      return !cls.contains('react-flow__minimap') && !cls.contains('react-flow__controls');
    },
  };

  let dataUrl: string;
  if (format === 'svg') {
    dataUrl = await toSvg(target, { ...options, skipFonts: true });
  } else if (format === 'jpeg') {
    dataUrl = await toJpeg(target, { ...options, quality: 0.95 });
  } else {
    dataUrl = await toPng(target, options);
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
