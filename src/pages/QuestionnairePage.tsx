import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessmentStore, getNextModule, expertReviewKey } from '../store/assessmentStore';
import {
  getVisibleIds, getModuleProgress, getNextId, isQuestionSkippedInState,
} from '../engine/assessmentEngine';
import QuestionCard from '../components/QuestionCard';
import ProgressBar from '../components/ProgressBar';
import ExpertReviewBox from '../components/ExpertReviewBox';
import CategoryReviewForm from '../components/CategoryReviewForm';
import { OptionLabel, Module } from '../engine/types';
import { showDetailView, getModeLabel } from '../utils/viewMode';

const MODULE_LABELS: Record<string, string> = {
  GENERAL:  'General — Phase 1 (All Sectors)',
  RETAIL:   'Retail Sector',
  SOFTWARE: 'Software House Sector',
  FACTORY:  'Small Factory Sector',
};

export default function QuestionnairePage() {
  const navigate = useNavigate();
  const {
    userInfo, currentQuestionId, currentModule,
    activeFlags, internalSkipsByModule, skippedIdsByModule, skipRecords, answers,
    answerQuestion, goBack, startModule,
    getCurrentQuestion, expertQuestionReviews, setExpertQuestionReview,
    categoryReviews, setCategoryReview,
  } = useAssessmentStore();

  const [localSelection, setLocalSelection] = useState<OptionLabel[]>([]);
  const [skipMessage, setSkipMessage] = useState<string | null>(null);
  const [pendingCategoryReview, setPendingCategoryReview] = useState<Module | null>(null);

  const isExpert = userInfo?.isExpertReview ?? false;
  const showDetails = showDetailView(userInfo);
  const modeLabel = getModeLabel(userInfo);

  useEffect(() => {
    if (!userInfo) navigate('/');
  }, [userInfo, navigate]);

  useEffect(() => {
    const stored = answers[currentQuestionId];
    if (stored) {
      setLocalSelection(Array.isArray(stored) ? stored : [stored]);
    } else {
      setLocalSelection([]);
    }
    setSkipMessage(null);
  }, [currentQuestionId, currentModule, answers]);

  const question = getCurrentQuestion();
  if (!userInfo || !question) return null;

  const state = useAssessmentStore.getState();
  const isSkipped = isQuestionSkippedInState(currentModule, currentQuestionId, state);
  const skipRec = skipRecords.find(
    s => s.module === currentModule && s.questionId === currentQuestionId,
  );

  const visible = getVisibleIds(currentModule, activeFlags, internalSkipsByModule, isExpert);
  const { answered, total } = getModuleProgress(
    currentModule, currentQuestionId, activeFlags, internalSkipsByModule, isExpert,
  );
  const questionNumber = visible.indexOf(currentQuestionId) + 1;
  const isLast = questionNumber === total;
  const isFirstQ = questionNumber === 0;
  const isFirstModule = currentModule === 'GENERAL';
  const reviewKey = expertReviewKey(currentModule, currentQuestionId);

  const handleSelect = useCallback((label: OptionLabel) => {
    if (isSkipped) return;
    if (question.isMultiSelect) {
      setLocalSelection(prev =>
        prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label],
      );
    } else {
      setLocalSelection([label]);
    }
  }, [question.isMultiSelect, isSkipped]);

  const advanceAfterModule = () => {
    const updatedStore = useAssessmentStore.getState();
    const nextModule = getNextModule(updatedStore.currentModule, userInfo);
    if (nextModule) {
      if (isExpert) {
        setPendingCategoryReview(updatedStore.currentModule);
      } else {
        startModule(nextModule);
      }
    } else {
      navigate('/results');
    }
  };

  const handleNext = () => {
    if (isSkipped) {
      const nextQ = getNextId(
        currentQuestionId, currentModule, activeFlags, internalSkipsByModule, isExpert,
      );
      if (nextQ === null) advanceAfterModule();
      else useAssessmentStore.setState({ currentQuestionId: nextQ });
      return;
    }

    if (localSelection.length === 0) return;
    const answer: OptionLabel | OptionLabel[] = question.isMultiSelect ? localSelection : localSelection[0];
    answerQuestion(currentQuestionId, answer);

    const selectedOpts = localSelection.map(l => question.options.find(o => o.label === l)!).filter(Boolean);
    const flagNames = selectedOpts.flatMap(o => o.setsFlag ? [o.setsFlag] : []);
    const skippedCount = selectedOpts.reduce((acc, opt) => acc + (opt.internalSkipTrigger?.length ?? 0), 0);
    if (skippedCount > 0 || flagNames.length > 0) {
      const msgs: string[] = [];
      if (flagNames.includes('SOLE_PROPRIETOR')) msgs.push('Sole-proprietor: staff questions skipped');
      if (flagNames.includes('NO_VENDORS')) msgs.push('No vendors: vendor questions skipped');
      if (flagNames.includes('NO_BACKUPS')) msgs.push('No backups: backup-testing skipped');
      if (flagNames.includes('NO_CLOUD')) msgs.push('No cloud: cloud posture excluded from denominator');
      if (skippedCount > 0 && !msgs.length) msgs.push(`${skippedCount} question(s) skipped`);
      setSkipMessage(msgs.join(' · '));
    }

    const updatedStore = useAssessmentStore.getState();
    const nextQ = getNextId(
      currentQuestionId, updatedStore.currentModule, updatedStore.activeFlags,
      updatedStore.internalSkipsByModule, isExpert,
    );
    if (nextQ === null) advanceAfterModule();
  };

  const handleCategoryContinue = () => {
    const mod = pendingCategoryReview;
    setPendingCategoryReview(null);
    const nextModule = getNextModule(mod!, userInfo);
    if (nextModule) startModule(nextModule);
    else navigate('/results');
  };

  const canProceed = isSkipped || localSelection.length > 0;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="border-b border-slate-200 px-6 py-4 sticky top-0 bg-white/95 backdrop-blur z-10 shadow-sm">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm text-slate-600 truncate">
              <span className="text-slate-900 font-medium">{userInfo.personName}</span>
              <span className="mx-2">·</span>
              <span>{userInfo.companyName}</span>
            </div>
            {modeLabel && (
              <span className="text-xs px-2 py-0.5 rounded-full border border-purple-300 bg-purple-50 text-purple-700 font-semibold">
                {modeLabel}
              </span>
            )}
          </div>
          <ProgressBar answered={answered} total={total} module={MODULE_LABELS[currentModule] ?? currentModule} />
        </div>
      </header>

      {isSkipped && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-3">
          <p className="text-center text-sm text-amber-900 max-w-3xl mx-auto font-medium">
            {showDetails
              ? `Status: Skipped — ${skipRec?.reason ?? 'Not applicable based on prior answers.'}`
              : 'This question does not apply based on your earlier answers.'}
          </p>
          {showDetails && skipRec?.triggeredBy && (
            <p className="text-center text-xs text-amber-700 mt-1">Triggered by: {skipRec.triggeredBy}</p>
          )}
        </div>
      )}

      {skipMessage && showDetails && (
        <div className="bg-cyan-50 border-b border-cyan-200 px-6 py-2">
          <p className="text-center text-xs text-cyan-800 max-w-3xl mx-auto">{skipMessage}</p>
        </div>
      )}

      <main className="flex-1 flex items-start justify-center p-6">
        <div className="w-full max-w-3xl space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <QuestionCard
              question={question}
              selected={localSelection.length === 1 ? localSelection[0] : localSelection}
              onSelect={handleSelect}
              questionNumber={questionNumber}
              totalVisible={total}
              disabled={isSkipped}
              showDetails={showDetails}
            />
          </div>

          {isExpert && (
            <ExpertReviewBox
              value={expertQuestionReviews[reviewKey] ?? {}}
              onChange={v => setExpertQuestionReview(reviewKey, v)}
            />
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => { setLocalSelection([]); goBack(); }}
              disabled={isFirstQ && isFirstModule}
              className="px-4 py-2 rounded-lg text-sm text-slate-600 border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40"
            >
              ← Back
            </button>
            <span className="text-xs text-slate-500 font-mono">{questionNumber} / {total}</span>
            <button
              type="button"
              onClick={handleNext}
              disabled={!canProceed}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-cyan-600 text-white hover:bg-cyan-500 disabled:bg-slate-300 disabled:text-slate-500"
            >
              {isLast ? (isExpert && currentModule !== 'FACTORY' ? 'Finish section →' : 'View report →') : 'Next →'}
            </button>
          </div>
        </div>
      </main>

      {pendingCategoryReview && (
        <CategoryReviewForm
          module={pendingCategoryReview}
          value={categoryReviews[pendingCategoryReview] ?? {}}
          onChange={v => setCategoryReview(pendingCategoryReview, v)}
          onContinue={handleCategoryContinue}
        />
      )}
    </div>
  );
}
