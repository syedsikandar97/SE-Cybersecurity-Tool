import { create } from 'zustand';
import {
  AssessmentState, UserInfo, OptionLabel, Module, Sector,
  ExpertReviewFields, CategoryReview, OverallExpertReview,
} from '../engine/types';
import {
  getQuestion, getNextId, getPrevId, getQuestions, recomputeAssessmentState,
  emptyModuleSkips, getVisibleIds,
} from '../engine/assessmentEngine';

interface StoreActions {
  setUserInfo: (info: UserInfo) => void;
  answerQuestion: (qId: number, answer: OptionLabel | OptionLabel[]) => void;
  goBack: () => void;
  startModule: (module: Module) => void;
  reset: () => void;
  setExpertQuestionReview: (key: string, fields: ExpertReviewFields) => void;
  setCategoryReview: (module: Module, review: CategoryReview) => void;
  setOverallExpertReview: (review: OverallExpertReview) => void;
  getCurrentQuestion: () => ReturnType<typeof getQuestion>;
  isModuleDone: () => boolean;
}

type Store = AssessmentState & StoreActions;

const INITIAL_STATE: AssessmentState = {
  userInfo: null,
  activeFlags: new Set(),
  internalSkipsByModule: emptyModuleSkips(),
  answers: {},
  skippedIdsByModule: emptyModuleSkips(),
  skipRecords: [],
  currentQuestionId: 1,
  currentModule: 'GENERAL',
  immediateActionables: [],
  futureCapabilityGroups: [],
  expertQuestionReviews: {},
  categoryReviews: {},
  overallExpertReview: {},
};

function applyRecompute(
  answers: Record<number, OptionLabel | OptionLabel[]>,
  userInfo: UserInfo | null,
  partial: Partial<AssessmentState>,
): Partial<AssessmentState> {
  const recomputed = recomputeAssessmentState(answers, userInfo);
  return { ...partial, ...recomputed, answers, userInfo };
}

export const useAssessmentStore = create<Store>((set, get) => ({
  ...INITIAL_STATE,

  setUserInfo: (info) => set({ userInfo: info }),

  startModule: (module) => {
    const state = get();
    const expertAll = state.userInfo?.isExpertReview ?? false;
    const visible = getVisibleIds(module, state.activeFlags, state.internalSkipsByModule, expertAll);
    const firstId = visible[0] ?? getQuestions(module)[0].id;
    set({ currentModule: module, currentQuestionId: firstId });
  },

  answerQuestion: (qId, answer) => {
    const state = get();
    const answers = { ...state.answers, [qId]: answer };
    const expertAll = state.userInfo?.isExpertReview ?? false;
    const recomputed = recomputeAssessmentState(answers, state.userInfo);
    const nextId = getNextId(
      qId, state.currentModule, recomputed.activeFlags, recomputed.internalSkipsByModule, expertAll,
    );

    set({
      answers,
      ...recomputed,
      currentQuestionId: nextId ?? qId,
    });
  },

  goBack: () => {
    const state = get();
    const expertAll = state.userInfo?.isExpertReview ?? false;
    const prevId = getPrevId(
      state.currentQuestionId, state.currentModule, state.activeFlags, state.internalSkipsByModule, expertAll,
    );
    if (prevId === null) return;

    const visible = getVisibleIds(
      state.currentModule, state.activeFlags, state.internalSkipsByModule, expertAll,
    );
    const prevIdx = visible.indexOf(prevId);
    const toRemove = new Set(visible.slice(prevIdx + 1));
    const newAnswers = { ...state.answers };
    toRemove.forEach(id => delete newAnswers[id]);

    set(applyRecompute(newAnswers, state.userInfo, {
      currentQuestionId: prevId,
      currentModule: state.currentModule,
    }));
  },

  reset: () => set({
    ...INITIAL_STATE,
    activeFlags: new Set(),
    internalSkipsByModule: emptyModuleSkips(),
    skippedIdsByModule: emptyModuleSkips(),
  }),

  setExpertQuestionReview: (key, fields) => set(s => ({
    expertQuestionReviews: { ...s.expertQuestionReviews, [key]: fields },
  })),

  setCategoryReview: (module, review) => set(s => ({
    categoryReviews: { ...s.categoryReviews, [module]: review },
  })),

  setOverallExpertReview: (review) => set({ overallExpertReview: review }),

  getCurrentQuestion: () => {
    const { currentQuestionId, currentModule } = get();
    return getQuestion(currentQuestionId, currentModule);
  },

  isModuleDone: () => {
    const state = get();
    const expertAll = state.userInfo?.isExpertReview ?? false;
    return getNextId(
      state.currentQuestionId, state.currentModule, state.activeFlags, state.internalSkipsByModule, expertAll,
    ) === null;
  },
}));

export const EXPERT_MODULE_ORDER: Module[] = ['GENERAL', 'RETAIL', 'SOFTWARE', 'FACTORY'];

export function getNextModule(current: Module, userInfo: UserInfo | null): Module | null {
  if (!userInfo?.isExpertReview) {
    if (current === 'GENERAL') return userInfo?.companyType as Sector ?? null;
    return null;
  }
  const idx = EXPERT_MODULE_ORDER.indexOf(current);
  return idx >= 0 && idx < EXPERT_MODULE_ORDER.length - 1 ? EXPERT_MODULE_ORDER[idx + 1] : null;
}

export function expertReviewKey(module: Module, questionId: number) {
  return `${module}-${questionId}`;
}
