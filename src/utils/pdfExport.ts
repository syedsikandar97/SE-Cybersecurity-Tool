import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';
import { getNodesBounds, getViewportForBounds } from '@xyflow/react';
import type { Node } from '@xyflow/react';
import {
  FinalReport, UserInfo, FutureCapabilityGroup, CategoryReview,
  OverallExpertReview, ExpertReviewFields,
} from '../engine/types';
import { getPercentageSlab } from '../engine/scoringUtils';
import { layoutRoadmap } from '../components/RoadmapFlow';
import { buildPostureFlowGraph } from '../components/PostureFlowchart';

const LIGHT = '#ffffff';
const CARD = '#f8fafc';
const TEXT = '#0f172a';
const MUTED = '#64748b';
const ACCENT = '#0891b2';

const TIER_COLORS = ['#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#0891b2'];
const SEV: Record<string, string> = { HIGH_CRITICAL: '#dc2626', MODERATE: '#ea580c', LOW: '#2563eb' };

async function captureFlow(elementId: string, nodes: Node[]): Promise<string | null> {
  const el = document.getElementById(elementId);
  if (!el) {
    console.log('[captureFlow] missing element', elementId);
    return null;
  }

  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    console.log('[captureFlow] invalid rect for', elementId, rect);
    return null;
  }

  console.log('[captureFlow] capture element', elementId, 'rect', rect);

  return toPng(el, {
    backgroundColor: LIGHT,
    width: Math.round(rect.width * 2),
    height: Math.round(rect.height * 2),
    style: {
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    },
    filter: (node: HTMLElement) => {
      const cls = node.classList;
      if (!cls) return true;
      return !cls.contains('react-flow__minimap') && !cls.contains('react-flow__controls');
    },
  });
}

function checkPage(doc: jsPDF, y: number, need: number, mar: number): number {
  const ph = doc.internal.pageSize.getHeight();
  if (y + need > ph - mar) {
    doc.addPage();
    doc.setFillColor(LIGHT);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), ph, 'F');
    return mar;
  }
  return y;
}

function printActionables(
  doc: jsPDF,
  items: FinalReport['immediateActionables'],
  heading: string,
  startY: number,
  mar: number,
  technical = true,
): number {
  const pw = doc.internal.pageSize.getWidth();
  const col = pw - 2 * mar;
  let y = startY;
  if (!items.length) return y;

  y = checkPage(doc, y, 12, mar);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(TEXT);
  doc.text(heading, mar, y + 5);
  y += 10;

  for (const a of items) {
    const desc = doc.splitTextToSize(a.description, col - 8);
    const boxH = technical
      ? 8 + desc.length * 4.2 + 14
      : 8 + desc.length * 4.2 + 4;
    y = checkPage(doc, y, boxH + 4, mar);

    doc.setFillColor(CARD);
    doc.setDrawColor('#e2e8f0');
    doc.roundedRect(mar, y, col, boxH, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    if (technical) {
      doc.setTextColor(SEV[a.severity] ?? SEV.LOW);
      doc.text(`${a.id} · ${a.severity === 'HIGH_CRITICAL' ? 'HIGH/CRITICAL' : a.severity}`, mar + 4, y + 5);
    } else {
      doc.setTextColor(MUTED);
      doc.text(`Action #${items.indexOf(a) + 1}`, mar + 4, y + 5);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(TEXT);
    doc.text(desc, mar + 4, y + (technical ? 10 : 8));

    if (technical) {
      const my = y + 10 + desc.length * 4.2;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(ACCENT);
      doc.text('NIST/ISO:', mar + 4, my + 2);
      doc.setFont('helvetica', 'normal');
      doc.text(a.nistMapping, mar + 22, my + 2);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor('#7c3aed');
      doc.text('Resilience:', mar + 4, my + 6);
      doc.setFont('helvetica', 'normal');
      doc.text(a.resilienceMetric, mar + 24, my + 6);
    }

    y += boxH + 4;
  }
  return y + 4;
}

function printFutureGroups(doc: jsPDF, groups: FutureCapabilityGroup[], startY: number, mar: number, technical = true): number {
  let y = startY;
  for (const g of groups) {
    y = checkPage(doc, y, 40, mar);
    const pw = doc.internal.pageSize.getWidth();
    const col = pw - 2 * mar;
    doc.setFillColor('#f5f3ff');
    doc.setDrawColor('#c4b5fd');
    doc.roundedRect(mar, y, col, 28, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor('#5b21b6');
    doc.text(`Missing Capability: ${g.missingCapability}`, mar + 4, y + 7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(MUTED);
    const why = doc.splitTextToSize(g.whySkipped, col - 8);
    doc.text(why, mar + 4, y + 12);
    y += 32;
    y = printActionables(doc, g.controls, 'Future Controls', y, mar, technical);
    if (g.futureNote) {
      y = checkPage(doc, y, 8, mar);
      doc.setFontSize(7);
      doc.setTextColor('#7c3aed');
      doc.text(g.futureNote, mar, y + 4);
      y += 8;
    }
  }
  return y;
}

function printResponses(doc: jsPDF, report: FinalReport, startY: number, mar: number, technical = true): number {
  let y = startY;
  y = checkPage(doc, y, 10, mar);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Your Responses', mar, y + 5);
  y += 10;

  for (const r of report.responses) {
    y = checkPage(doc, y, 16, mar);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(
      technical
        ? `Q${r.questionId} (${r.module}) — ${r.title.substring(0, 60)}`
        : `Question ${r.questionId}`,
      mar, y + 4,
    );
    doc.setFont('helvetica', 'normal');
    if (r.status === 'skipped') {
      doc.setTextColor('#b45309');
      doc.text(technical ? `Skipped: ${r.skipReason ?? ''}` : 'Not applicable based on earlier answers.', mar, y + 9);
      if (technical && r.triggeredBy) doc.text(`Triggered by: ${r.triggeredBy}`, mar, y + 13);
    } else {
      doc.setTextColor(TEXT);
      const t = doc.splitTextToSize(r.selectedText ?? '', 180);
      doc.text(t, mar, y + 9);
      if (technical) doc.text(`Score: ${r.pointsEarned} / ${r.maxMarks}`, mar, y + 9 + t.length * 4);
    }
    y += 18;
  }
  return y;
}

function addReportToPdf(doc: jsPDF, label: string, report: FinalReport, mar: number, technical = true): void {
  const pw = doc.internal.pageSize.getWidth();
  doc.addPage();
  doc.setFillColor(LIGHT);
  doc.rect(0, 0, pw, doc.internal.pageSize.getHeight(), 'F');

  let y = mar;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(ACCENT);
  doc.text(label, mar, y + 6);
  y += 12;

  doc.setFontSize(10);
  doc.setTextColor(TEXT);
  if (technical) {
    doc.text(
      `Posture: ${getPercentageSlab(report.percentage)} · Tier ${report.tier} (${report.tierLabel})`,
      mar,
      y + 4,
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(MUTED);
    doc.text(`Earned ${report.earnedMarks} / Available ${report.maxMarks} marks`, mar, y + 10);
    y += 18;
  } else {
    doc.text(`${label} — Assessment Results`, mar, y + 4);
    y += 12;
  }

  y = printActionables(doc, report.immediateActionables, 'Immediate Actionables', y, mar, technical);
  y = printFutureGroups(doc, report.futureCapabilityGroups, y, mar, technical);
  printResponses(doc, report, y, mar, technical);
}

export interface PdfExportOptions {
  categoryReviews?: Partial<Record<string, CategoryReview>>;
  overallExpertReview?: OverallExpertReview;
  expertQuestionReviews?: Record<string, ExpertReviewFields>;
  includeTechnicalDetails?: boolean;
}

export async function exportFullPdf(
  userInfo: UserInfo,
  reports: { label: string; report: FinalReport; prefix?: string }[],
  options: PdfExportOptions = {},
) {
  const technical = options.includeTechnicalDetails ?? userInfo.isExpertReview;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const mar = 14;

  doc.setFillColor(LIGHT);
  doc.rect(0, 0, pw, ph, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(TEXT);
  doc.text('SE Cybersecurity Self-Assessment', mar, 28);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(MUTED);
  doc.text('A Resource-Efficient Assessment Tool for Small Enterprises in Pakistan', mar, 36);
  doc.setTextColor(ACCENT);
  doc.text('NIST CSF 1.1 + ISO/IEC 27001:2022', mar, 43);

  doc.setFillColor(CARD);
  doc.roundedRect(mar, 50, pw - 2 * mar, 32, 3, 3, 'F');
  doc.setFontSize(10);
  doc.setTextColor(TEXT);
  doc.text(userInfo.personName, mar + 4, 58);
  doc.setFontSize(9);
  doc.setTextColor(MUTED);
  doc.text(`${userInfo.designation} · ${userInfo.companyName}`, mar + 4, 64);
  doc.text(
    userInfo.isExpertReview ? 'Expert Validation Mode' : technical ? 'Admin Analysis Report' : `Sector: ${userInfo.companyType ?? ''}`,
    mar + 4, 70,
  );

  let cy = 90;
  if (technical) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(TEXT);
    doc.text('Assessment Summary (applicable-question scoring)', mar, cy);
    cy += 8;

    for (const { label, report } of reports) {
      const tc = TIER_COLORS[report.tier - 1] ?? ACCENT;
      doc.setFillColor(CARD);
      doc.roundedRect(mar, cy, pw - 2 * mar, 14, 2, 2, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(TEXT);
      doc.text(label, mar + 4, cy + 6);
      doc.setTextColor(tc);
      doc.text(getPercentageSlab(report.percentage), pw - mar - 4, cy + 6, { align: 'right' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(MUTED);
      doc.text(`Tier ${report.tier} · ${report.earnedMarks}/${report.maxMarks} marks`, mar + 4, cy + 11);
      cy += 16;
    }
  }

  for (const { label, report, prefix } of reports) {
    addReportToPdf(doc, label, report, mar, technical);
    if (prefix) {
      const roadImg = await captureFlow(`roadmap-${prefix}`, layoutRoadmap(report).nodes);
      if (roadImg) {
        doc.addPage();
        doc.setFillColor(LIGHT);
        doc.rect(0, 0, pw, ph, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(ACCENT);
        doc.text(`Implementation Roadmap — ${label}`, mar, 14);
        const iw = pw - 2 * mar;
        const imgHeight = iw * 0.5;
        doc.addImage(roadImg, 'PNG', mar, 24, iw, imgHeight);
      }
      const posImg = await captureFlow(`posture-${prefix}`, buildPostureFlowGraph(report).nodes);
      if (posImg) {
        doc.addPage();
        doc.setFillColor(LIGHT);
        doc.rect(0, 0, pw, ph, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(ACCENT);
        doc.text(`Personalized Posture Flowchart — ${label}`, mar, 14);
        const iw = pw - 2 * mar;
        const imgHeight = iw * 0.6;
        doc.addImage(posImg, 'PNG', mar, 24, iw, imgHeight);
      }
    }
  }

  if (userInfo.isExpertReview && options.overallExpertReview) {
    doc.addPage();
    let y = mar;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Expert Validation Notes', mar, y + 5);
    y += 12;
    const o = options.overallExpertReview;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    for (const [k, v] of Object.entries(o)) {
      if (!v) continue;
      y = checkPage(doc, y, 12, mar);
      doc.text(`${k}: ${v}`, mar, y + 4);
      y += 8;
    }
  }

  doc.save(`SE-CyberAssessment-${userInfo.companyName.replace(/\s+/g, '-')}.pdf`);
}

export async function exportResponsesPdf(userInfo: UserInfo, report: FinalReport, technical = false) {
  const doc = new jsPDF();
  const mar = 14;
  doc.setFillColor(LIGHT);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), doc.internal.pageSize.getHeight(), 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('SE Cybersecurity — Your Responses', mar, 20);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`${userInfo.companyName} · ${userInfo.personName}`, mar, 28);
  printResponses(doc, report, 36, mar, technical);
  doc.save(`SE-Responses-${userInfo.companyName.replace(/\s+/g, '-')}.pdf`);
}
