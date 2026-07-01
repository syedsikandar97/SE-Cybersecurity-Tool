import {
  QuestionModel, OptionLabel, GlobalFlag, Sector, Module,
  ActionableItem, FinalReport, ExpertReport, AssessmentState,
  UserInfo, ModuleSkipMap, FutureCapabilityGroup, QuestionResponseRecord,
  SkipRecord, ScoreDiagnosticRow, OptionModel,
} from './types';
import { GENERAL_QUESTIONS } from '../data/generalQuestions';
import { RETAIL_QUESTIONS } from '../data/retailQuestions';
import { SOFTWARE_QUESTIONS } from '../data/softwareQuestions';
import { FACTORY_QUESTIONS } from '../data/factoryQuestions';
import { ALL_ACTIONABLES } from '../data/actionables';
import { getPercentageSlab, MARKS_PER_QUESTION } from './scoringUtils';

export { getPercentageSlab, MARKS_PER_QUESTION };

const ALL_MODULES: Module[] = ['GENERAL', 'RETAIL', 'SOFTWARE', 'FACTORY'];

export function emptyModuleSkips(): ModuleSkipMap {
  return { GENERAL: new Set(), RETAIL: new Set(), SOFTWARE: new Set(), FACTORY: new Set() };
}

export function getInternalSkips(map: ModuleSkipMap, module: Module): Set<number> {
  return map[module] ?? new Set();
}

export function getTier(pct: number): { tier: number; label: string } {
  if (pct >= 1 && pct <= 20) return { tier: 1, label: 'Critical Risk' };
  if (pct >= 21 && pct <= 40) return { tier: 2, label: 'High Risk' };
  if (pct >= 41 && pct <= 60) return { tier: 3, label: 'Moderate Risk' };
  if (pct >= 61 && pct <= 80) return { tier: 4, label: 'Managed / Developing' };
  if (pct >= 81 && pct <= 100) return { tier: 5, label: 'Optimized / Proactive' };
  return { tier: 1, label: 'Critical Risk' };
}

export function getQuestions(module: Module): QuestionModel[] {
  if (module === 'GENERAL') return GENERAL_QUESTIONS;
  if (module === 'RETAIL') return RETAIL_QUESTIONS;
  if (module === 'SOFTWARE') return SOFTWARE_QUESTIONS;
  return FACTORY_QUESTIONS;
}

export function getQuestion(id: number, module: Module): QuestionModel | undefined {
  return getQuestions(module).find(q => q.id === id);
}

export function shouldSkip(
  question: QuestionModel,
  activeFlags: Set<GlobalFlag>,
  internalSkips: Set<number>,
): boolean {
  if (internalSkips.has(question.id)) return true;
  return question.skipIfFlags.some(f => activeFlags.has(f));
}

export function getVisibleIds(
  module: Module,
  activeFlags: Set<GlobalFlag>,
  internalSkipsByModule: ModuleSkipMap,
  expertShowAll = false,
): number[] {
  if (expertShowAll) return getQuestions(module).map(q => q.id);
  const internalSkips = getInternalSkips(internalSkipsByModule, module);
  return getQuestions(module)
    .filter(q => !shouldSkip(q, activeFlags, internalSkips))
    .map(q => q.id);
}

export function getNextId(
  currentId: number,
  module: Module,
  activeFlags: Set<GlobalFlag>,
  internalSkipsByModule: ModuleSkipMap,
  expertShowAll = false,
): number | null {
  const ids = getVisibleIds(module, activeFlags, internalSkipsByModule, expertShowAll);
  const idx = ids.indexOf(currentId);
  return idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null;
}

export function getPrevId(
  currentId: number,
  module: Module,
  activeFlags: Set<GlobalFlag>,
  internalSkipsByModule: ModuleSkipMap,
  expertShowAll = false,
): number | null {
  const ids = getVisibleIds(module, activeFlags, internalSkipsByModule, expertShowAll);
  const idx = ids.indexOf(currentId);
  return idx > 0 ? ids[idx - 1] : null;
}

export interface AnswerResult {
  pointsEarned: number;
  maxMarks: number;
  isCapabilitySkip: boolean;
  newFlags: GlobalFlag[];
  newInternalSkips: number[];
  immediateIds: string[];
  futureIds: string[];
  capabilityGroup?: Omit<FutureCapabilityGroup, 'controls'>;
}

function getSelectedOptions(q: QuestionModel, chosen: OptionLabel | OptionLabel[]): OptionModel[] {
  const labels = Array.isArray(chosen) ? chosen : [chosen];
  return labels.map(l => q.options.find(o => o.label === l)!).filter(Boolean);
}

export function processAnswer(question: QuestionModel, chosen: OptionLabel | OptionLabel[]): AnswerResult {
  const opts = getSelectedOptions(question, chosen);
  const pointsEarned = question.isMultiSelect
    ? Math.min(...opts.map(o => o.points))
    : (opts[0]?.points ?? 0);

  const isCapabilitySkip = opts.some(o => o.capabilitySkip === true);
  const maxMarks = isCapabilitySkip ? 0 : MARKS_PER_QUESTION;

  const newFlags: GlobalFlag[] = [];
  const newInternalSkips: number[] = [];
  const immediateIds: string[] = [];
  const futureIds: string[] = [];
  let capabilityGroup: AnswerResult['capabilityGroup'];

  for (const opt of opts) {
    if (opt.setsFlag) newFlags.push(opt.setsFlag);
    if (opt.internalSkipTrigger) newInternalSkips.push(...opt.internalSkipTrigger);
    immediateIds.push(...opt.immediateActionableIds);
    futureIds.push(...opt.futureActionableIds);
    if (opt.capabilitySkip && opt.capabilitySkipMeta) {
      capabilityGroup = {
        id: `cap-${question.id}-${opt.label}`,
        missingCapability: opt.capabilitySkipMeta.missingCapability,
        whySkipped: opt.capabilitySkipMeta.whySkipped,
        triggerModule: 'GENERAL',
        triggerQuestionId: question.id,
        triggerQuestionTitle: question.title,
        triggerAnswerLabel: opt.label,
        triggerAnswerText: opt.text,
        futureNote: opt.capabilitySkipMeta.futureNote,
      };
    }
  }

  return {
    pointsEarned: isCapabilitySkip ? 0 : pointsEarned,
    maxMarks,
    isCapabilitySkip,
    newFlags,
    newInternalSkips,
    immediateIds,
    futureIds,
    capabilityGroup,
  };
}

export function resolveActionables(ids: string[]): ActionableItem[] {
  const seen = new Set<string>();
  const result: ActionableItem[] = [];
  for (const id of ids) {
    if (!seen.has(id) && ALL_ACTIONABLES[id]) {
      seen.add(id);
      result.push(ALL_ACTIONABLES[id]);
    }
  }
  return result;
}

export function sortBySeverity(items: ActionableItem[]): ActionableItem[] {
  return [...items].sort((a, b) => b.severityPoints - a.severityPoints);
}

function mergeActionableLists(existing: ActionableItem[], newIds: string[]): ActionableItem[] {
  const existingIds = new Set(existing.map(a => a.id));
  return [...existing, ...resolveActionables(newIds).filter(a => !existingIds.has(a.id))];
}

function mergeGroups(existing: FutureCapabilityGroup[], group: FutureCapabilityGroup): FutureCapabilityGroup[] {
  const idx = existing.findIndex(g => g.id === group.id);
  if (idx >= 0) {
    const merged = { ...existing[idx] };
    const ids = new Set(merged.controls.map(c => c.id));
    for (const c of group.controls) {
      if (!ids.has(c.id)) merged.controls.push(c);
    }
    merged.controls = sortBySeverity(merged.controls);
    const next = [...existing];
    next[idx] = merged;
    return next;
  }
  return [...existing, { ...group, controls: sortBySeverity(group.controls) }];
}

function filterByPrefixes(items: ActionableItem[], prefixes: string[]): ActionableItem[] {
  return items.filter(a => prefixes.some(p => a.id.startsWith(p)));
}

function filterGroups(groups: FutureCapabilityGroup[], prefixes: string[]): FutureCapabilityGroup[] {
  return groups
    .map(g => ({
      ...g,
      controls: sortBySeverity(g.controls.filter(c => prefixes.some(p => c.id.startsWith(p)))),
    }))
    .filter(g => g.controls.length > 0);
}

function filterResponses(responses: QuestionResponseRecord[], modules: Module[]): QuestionResponseRecord[] {
  return responses.filter(r => modules.includes(r.module));
}

export function getAssessmentModules(userInfo: UserInfo | null): Module[] {
  if (!userInfo) return ['GENERAL'];
  if (userInfo.isExpertReview) return ALL_MODULES;
  if (userInfo.companyType) return ['GENERAL', userInfo.companyType];
  return ['GENERAL'];
}

function buildFutureGroup(
  module: Module,
  question: QuestionModel,
  opt: OptionModel,
  controlIds: string[],
): FutureCapabilityGroup {
  const meta = opt.capabilitySkipMeta;
  return {
    id: `cap-${module}-${question.id}-${opt.label}`,
    missingCapability: meta?.missingCapability ?? 'Missing Capability',
    whySkipped: meta?.whySkipped ?? 'Capability not present in current operations.',
    triggerModule: module,
    triggerQuestionId: question.id,
    triggerQuestionTitle: question.title,
    triggerAnswerLabel: opt.label,
    triggerAnswerText: opt.text,
    futureNote: meta?.futureNote,
    controls: sortBySeverity(resolveActionables(controlIds)),
  };
}

export function recomputeAssessmentState(
  answers: Record<number, OptionLabel | OptionLabel[]>,
  userInfo: UserInfo | null,
): Pick<
  AssessmentState,
  | 'activeFlags'
  | 'internalSkipsByModule'
  | 'skippedIdsByModule'
  | 'skipRecords'
  | 'immediateActionables'
  | 'futureCapabilityGroups'
> {
  const modules = getAssessmentModules(userInfo);
  const activeFlags = new Set<GlobalFlag>();
  const internalSkipsByModule = emptyModuleSkips();
  const skippedIdsByModule = emptyModuleSkips();
  const skipRecords: SkipRecord[] = [];
  let immediateActionables: ActionableItem[] = [];
  let futureCapabilityGroups: FutureCapabilityGroup[] = [];

  for (const module of modules) {
    const internalSkips = internalSkipsByModule[module];
    const skippedIds = skippedIdsByModule[module];

    for (const q of getQuestions(module)) {
      if (shouldSkip(q, activeFlags, internalSkips)) {
        skippedIds.add(q.id);
        const trigger = skipRecords.find(s => s.module === module) ?? skipRecords[skipRecords.length - 1];
        skipRecords.push({
          module,
          questionId: q.id,
          reason: q.skipIfFlags.length
            ? `Skipped due to global flag: ${q.skipIfFlags.filter(f => activeFlags.has(f)).join(', ')}`
            : 'Skipped due to capability or dependency from a prior answer.',
          triggeredBy: trigger
            ? `Q${trigger.questionId} in ${trigger.module}`
            : 'Prior capability selection',
        });
        const futureIds: string[] = [];
        for (const opt of q.options) {
          futureIds.push(...opt.futureActionableIds, ...opt.immediateActionableIds);
        }
        if (futureIds.length) {
          futureCapabilityGroups = mergeGroups(futureCapabilityGroups, {
            id: `skip-${module}-${q.id}`,
            missingCapability: q.title,
            whySkipped: 'This control area is not applicable until the missing capability is adopted.',
            triggerModule: module,
            triggerQuestionId: q.id,
            triggerQuestionTitle: q.title,
            triggerAnswerLabel: 'A',
            triggerAnswerText: 'N/A (auto-skipped)',
            controls: resolveActionables(futureIds),
          });
        }
        continue;
      }

      const ans = answers[q.id];
      if (!ans) continue;

      const result = processAnswer(q, ans);
      if (result.capabilityGroup) {
        const group: FutureCapabilityGroup = {
          ...result.capabilityGroup,
          triggerModule: module,
          controls: sortBySeverity(resolveActionables(result.futureIds)),
        };
        futureCapabilityGroups = mergeGroups(futureCapabilityGroups, group);
      }

      result.newFlags.forEach(f => activeFlags.add(f));
      result.newInternalSkips.forEach(id => internalSkips.add(id));
      immediateActionables = mergeActionableLists(immediateActionables, result.immediateIds);

      if (result.futureIds.length && !result.isCapabilitySkip) {
        const opts = getSelectedOptions(q, ans);
        for (const opt of opts) {
          if (opt.futureActionableIds.length) {
            futureCapabilityGroups = mergeGroups(
              futureCapabilityGroups,
              buildFutureGroup(module, q, opt, opt.futureActionableIds),
            );
          }
        }
      }

      for (const q2 of getQuestions(module)) {
        if (skippedIds.has(q2.id)) continue;
        if (shouldSkip(q2, activeFlags, internalSkips)) {
          skippedIds.add(q2.id);
          skipRecords.push({
            module,
            questionId: q2.id,
            reason: 'Dependent question skipped after capability or flag trigger.',
            triggeredBy: `Q${q.id} — ${Array.isArray(ans) ? ans.join(', ') : ans}`,
          });
          const fids: string[] = [];
          for (const opt of q2.options) {
            fids.push(...opt.futureActionableIds, ...opt.immediateActionableIds);
          }
          if (fids.length) {
            futureCapabilityGroups = mergeGroups(futureCapabilityGroups, {
              id: `skip-${module}-${q2.id}-from-${q.id}`,
              missingCapability: q2.title,
              whySkipped: `Skipped because Q${q.id} indicated this capability is not in use.`,
              triggerModule: module,
              triggerQuestionId: q.id,
              triggerQuestionTitle: q.title,
              triggerAnswerLabel: Array.isArray(ans) ? ans[0] : ans,
              triggerAnswerText: getSelectedOptions(q, ans).map(o => o.text).join('; '),
              controls: resolveActionables(fids),
            });
          }
        }
      }
    }
  }

  return {
    activeFlags,
    internalSkipsByModule,
    skippedIdsByModule,
    skipRecords,
    immediateActionables,
    futureCapabilityGroups,
  };
}

function buildResponsesForModules(
  modules: Module[],
  answers: Record<number, OptionLabel | OptionLabel[]>,
  activeFlags: Set<GlobalFlag>,
  internalSkipsByModule: ModuleSkipMap,
  skippedIdsByModule: ModuleSkipMap,
  skipRecords: SkipRecord[],
): QuestionResponseRecord[] {
  const responses: QuestionResponseRecord[] = [];

  for (const module of modules) {
    const internalSkips = getInternalSkips(internalSkipsByModule, module);
    const skippedIds = skippedIdsByModule[module];

    for (const q of getQuestions(module)) {
      const skipRec = skipRecords.find(s => s.module === module && s.questionId === q.id);
      const isSkipped = skippedIds.has(q.id) || shouldSkip(q, activeFlags, internalSkips);

      if (isSkipped && !answers[q.id]) {
        responses.push({
          module,
          questionId: q.id,
          phase: q.phase,
          title: q.title,
          status: 'skipped',
          skipReason: skipRec?.reason ?? 'Question skipped (capability or flag).',
          triggeredBy: skipRec?.triggeredBy,
          pointsEarned: 0,
          maxMarks: 0,
        });
        continue;
      }

      const ans = answers[q.id];
      if (!ans) continue;

      const result = processAnswer(q, ans);
      const opts = getSelectedOptions(q, ans);
      responses.push({
        module,
        questionId: q.id,
        phase: q.phase,
        title: q.title,
        status: 'answered',
        selectedLabels: Array.isArray(ans) ? ans : [ans],
        selectedText: opts.map(o => `${o.label}) ${o.text}`).join(' | '),
        pointsEarned: result.pointsEarned,
        maxMarks: result.maxMarks,
        triggeredActionableIds: result.immediateIds,
        futureGroupId: result.capabilityGroup?.id,
      });
    }
  }

  return responses;
}

function buildReportFromResponses(
  responses: QuestionResponseRecord[],
  immediateIds: string[],
  groups: FutureCapabilityGroup[],
): FinalReport {
  const applicable = responses.filter(r => r.status === 'answered' || r.status === 'skipped');
  const earnedMarks = responses.reduce((s, r) => s + r.pointsEarned, 0);
  const maxMarks = responses.reduce((s, r) => s + r.maxMarks, 0);
  const percentage = maxMarks > 0 ? Math.round((earnedMarks / maxMarks) * 100) : 0;
  const { tier, label: tierLabel } = getTier(percentage);

  return {
    earnedMarks,
    maxMarks,
    score: earnedMarks,
    percentage,
    tier,
    tierLabel,
    immediateActionables: sortBySeverity(resolveActionables([...new Set(immediateIds)])),
    futureCapabilityGroups: groups,
    responses: applicable,
  };
}

export function buildSeReport(state: AssessmentState): FinalReport {
  const sector = state.userInfo?.companyType;
  if (!sector) {
    return buildReportFromResponses([], [], []);
  }
  const modules: Module[] = ['GENERAL', sector];
  const recomputed = recomputeAssessmentState(state.answers, state.userInfo);
  const responses = buildResponsesForModules(
    modules,
    state.answers,
    recomputed.activeFlags,
    recomputed.internalSkipsByModule,
    recomputed.skippedIdsByModule,
    recomputed.skipRecords,
  );
  const imm = filterByPrefixes(recomputed.immediateActionables, ['G', sector[0]]);
  const groups = filterGroups(recomputed.futureCapabilityGroups, ['G', sector[0]]);
  return buildReportFromResponses(responses, imm.map(a => a.id), groups);
}

export function buildExpertReport(state: AssessmentState): ExpertReport {
  const recomputed = recomputeAssessmentState(state.answers, state.userInfo);

  const buildSector = (sector: Sector, prefix: string): FinalReport => {
    const modules: Module[] = ['GENERAL', sector];
    const responses = buildResponsesForModules(
      modules,
      state.answers,
      recomputed.activeFlags,
      recomputed.internalSkipsByModule,
      recomputed.skippedIdsByModule,
      recomputed.skipRecords,
    );
    const imm = filterByPrefixes(recomputed.immediateActionables, ['G', prefix]);
    const groups = filterGroups(recomputed.futureCapabilityGroups, ['G', prefix]);
    return buildReportFromResponses(responses, imm.map(a => a.id), groups);
  };

  return {
    retail: buildSector('RETAIL', 'R'),
    software: buildSector('SOFTWARE', 'S'),
    factory: buildSector('FACTORY', 'F'),
  };
}

export function generateScoreDiagnostic(userInfo: UserInfo | null): {
  rows: ScoreDiagnosticRow[];
  rootCause: string;
  legacyFixedDenominator: number;
  dynamicMaxMarks: number;
  dynamicEarned: number;
} {
  const modules = getAssessmentModules(userInfo);
  const answers: Record<number, OptionLabel | OptionLabel[]> = {};
  const rows: ScoreDiagnosticRow[] = [];

  for (const module of modules) {
    for (const q of getQuestions(module)) {
      const maxOpt = Math.max(...q.options.map(o => o.points));
      const capSkip = q.options.some(o => o.capabilitySkip);
      rows.push({
        module,
        questionId: q.id,
        title: q.title,
        maxPossible: capSkip ? 0 : MARKS_PER_QUESTION,
        expectedMax: capSkip ? 0 : MARKS_PER_QUESTION,
        actualEarned: 0,
        status: 'unanswered',
        notes: capSkip ? 'Capability skip option exists' : `Max option points: ${maxOpt}`,
      });
    }
  }

  const legacyFixedDenominator = modules.includes('GENERAL') && modules.length >= 2
    ? 25 * MARKS_PER_QUESTION
    : modules.length * 13 * MARKS_PER_QUESTION;

  let rootCause =
    'Legacy UI summed earned points against a fixed 250 denominator. Q6 Option A was 0 points while other questions use up to 10 — a perfect run could show 260/250 if Q6 was corrected to 10 without switching to dynamic applicable-question scoring.';

  if (userInfo) {
    const state = { answers, userInfo } as AssessmentState;
    const sme = userInfo.isExpertReview ? null : buildSeReport({
      ...state,
      answers,
      userInfo,
      activeFlags: new Set(),
      internalSkipsByModule: emptyModuleSkips(),
      skippedIdsByModule: emptyModuleSkips(),
      skipRecords: [],
      immediateActionables: [],
      futureCapabilityGroups: [],
      expertQuestionReviews: {},
      categoryReviews: {},
      overallExpertReview: {},
      currentQuestionId: 1,
      currentModule: 'GENERAL',
    });
    const dynamicMaxMarks = sme?.maxMarks ?? 0;
    const dynamicEarned = sme?.earnedMarks ?? 0;
    return { rows, rootCause, legacyFixedDenominator, dynamicMaxMarks, dynamicEarned };
  }

  return { rows, rootCause, legacyFixedDenominator, dynamicMaxMarks: 250, dynamicEarned: 0 };
}

export function getModuleProgress(
  module: Module,
  currentId: number,
  activeFlags: Set<GlobalFlag>,
  internalSkipsByModule: ModuleSkipMap,
  expertShowAll = false,
): { answered: number; total: number } {
  const visible = getVisibleIds(module, activeFlags, internalSkipsByModule, expertShowAll);
  const idx = visible.indexOf(currentId);
  return { answered: Math.max(0, idx), total: visible.length };
}

export function isQuestionSkippedInState(
  module: Module,
  questionId: number,
  state: Pick<AssessmentState, 'activeFlags' | 'internalSkipsByModule' | 'skippedIdsByModule'>,
): boolean {
  const q = getQuestion(questionId, module);
  if (!q) return false;
  return (
    state.skippedIdsByModule[module]?.has(questionId) ||
    shouldSkip(q, state.activeFlags, getInternalSkips(state.internalSkipsByModule, module))
  );
}
