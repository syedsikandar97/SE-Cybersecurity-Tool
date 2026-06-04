import { toPng, toJpeg, toSvg } from 'html-to-image';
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
  if (!el) {
    console.log('[exportReactFlowDiagram] missing element', elementId);
    return;
  }

  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    console.log('[exportReactFlowDiagram] invalid rect for', elementId, rect);
    return;
  }

  console.log('[exportReactFlowDiagram] capture element', elementId, 'rect', rect, 'nodes', nodes.length);

  const options = {
    backgroundColor: LIGHT_BG,
    width: Math.round(rect.width * scale),
    height: Math.round(rect.height * scale),
    style: {
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    },
    filter: (node: HTMLElement) => {
      const cls = node.classList;
      if (!cls) return true;
      return !cls.contains('react-flow__minimap') && !cls.contains('react-flow__controls');
    },
  };

  let dataUrl: string;
  if (format === 'svg') {
    dataUrl = await toSvg(el, { ...options, skipFonts: true });
  } else if (format === 'jpeg') {
    dataUrl = await toJpeg(el, { ...options, quality: 0.95 });
  } else {
    dataUrl = await toPng(el, options);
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
