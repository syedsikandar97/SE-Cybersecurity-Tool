import { useEffect, useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAssessmentStore } from '../store/assessmentStore';
import { buildSeReport, buildExpertReport } from '../engine/assessmentEngine';
import { FinalReport } from '../engine/types';
import ScoreGauge from '../components/ScoreGauge';
import ActionableCard from '../components/ActionableCard';
import FutureCapabilityGroups from '../components/FutureCapabilityGroups';
import ResponsesSection from '../components/ResponsesSection';
import RoadmapFlow from '../components/RoadmapFlow';
import PostureFlowchart from '../components/PostureFlowchart';
import { exportFullPdf, exportResponsesPdf } from '../utils/pdfExport';
import { showDetailView, ADMIN_PASSWORD } from '../utils/viewMode';

function ReportPanel({
  report,
  title,
  roadmapId,
  postureId,
  exportSectionId,
  showDetails,
}: {
  report: FinalReport;
  title: string;
  roadmapId: string;
  postureId: string;
  exportSectionId: string;
  showDetails: boolean;
}) {
  const [tab, setTab] = useState<'immediate' | 'future' | 'responses'>('immediate');

  return (
    <div id={exportSectionId} className="space-y-8 bg-white p-1">
      <div>
        <p className="text-sm font-semibold text-cyan-700 uppercase tracking-wider">{title}</p>
        <h2 className="text-xl font-bold text-slate-900 mt-1">
          {showDetails ? 'Current Posture' : 'Your Assessment Results'}
        </h2>
      </div>

      {showDetails && (
        <ScoreGauge
          percentage={report.percentage}
          tier={report.tier}
          earnedMarks={report.earnedMarks}
          maxMarks={report.maxMarks}
        />
      )}

      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit flex-wrap">
        {(['immediate', 'future', 'responses'] as const).map(t => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            {t === 'immediate' && `Action Items (${report.immediateActionables.length})`}
            {t === 'future' && `Future Plan (${report.futureCapabilityGroups.length})`}
            {t === 'responses' && `Your Answers (${report.responses.length})`}
          </button>
        ))}
      </div>

      {tab === 'immediate' && (
        <div className="space-y-3">
          {report.immediateActionables.length === 0
            ? <p className="text-slate-500 text-sm py-6 text-center">No immediate actions required.</p>
            : report.immediateActionables.map((a, i) => (
              <ActionableCard key={a.id} item={a} index={i} showDetails={showDetails} />
            ))}
        </div>
      )}
      {tab === 'future' && <FutureCapabilityGroups groups={report.futureCapabilityGroups} showDetails={showDetails} />}
      {tab === 'responses' && <ResponsesSection responses={report.responses} showDetails={showDetails} />}

      <section className="space-y-3 pt-4 border-t border-slate-200">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Implementation Roadmap</h3>
        <RoadmapFlow report={report} elementId={roadmapId} prefix={roadmapId.replace('roadmap-', '')} />
      </section>

      <section className="space-y-3 pt-4 border-t border-slate-200">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Personalized Posture Flowchart</h3>
        <PostureFlowchart report={report} elementId={postureId} prefix={postureId.replace('posture-', '')} />
      </section>
    </div>
  );
}

export default function ResultsPage() {
  const navigate = useNavigate();
  const state = useAssessmentStore();
  const { userInfo, reset, categoryReviews, overallExpertReview, setOverallExpertReview, expertQuestionReviews } = state;
  const [expertTab, setExpertTab] = useState<'retail' | 'software' | 'factory'>('retail');
  const [exporting, setExporting] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  const exportWait = useRef(600);

  useEffect(() => {
    if (!userInfo) navigate('/');
  }, [userInfo, navigate]);

  if (!userInfo) return null;

  const showDetails = showDetailView(userInfo, adminUnlocked);
  const seReport = buildSeReport(state);
  const expertReports = buildExpertReport(state);

  const activeReport = userInfo.isExpertReview ? expertReports[expertTab] : seReport;
  const reportTitle = userInfo.isExpertReview
    ? { retail: 'Retail (General + Retail)', software: 'Software House (General + Software)', factory: 'Factory (General + Factory)' }[expertTab]
    : `${userInfo.companyType} Assessment`;

  const pdfReports = userInfo.isExpertReview
    ? [
        { label: 'Retail', report: expertReports.retail, prefix: 'retail' },
        { label: 'Software House', report: expertReports.software, prefix: 'software' },
        { label: 'Factory', report: expertReports.factory, prefix: 'factory' },
      ]
    : [{ label: userInfo.companyType ?? 'SE', report: seReport, prefix: 'se' }];

  const runExport = async (kind: 'pdf' | 'responses') => {
    setExporting(true);
    await new Promise(r => setTimeout(r, exportWait.current));
    try {
      if (kind === 'pdf') {
        await exportFullPdf(userInfo, pdfReports, {
          categoryReviews,
          overallExpertReview,
          expertQuestionReviews,
          includeTechnicalDetails: showDetails,
        });
      } else if (kind === 'responses') {
        await exportResponsesPdf(userInfo, activeReport, showDetails);
      }
    } finally {
      setExporting(false);
    }
  };

  const handleAdminUnlock = () => {
    if (adminPassword !== ADMIN_PASSWORD) {
      setAdminError('Incorrect admin password.');
      return;
    }
    setAdminError('');
    setAdminUnlocked(true);
    setShowAdminPrompt(false);
    setAdminPassword('');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white shadow-sm sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-6 py-5">
          <h1 className="text-2xl font-bold text-slate-900">SE Cybersecurity Posture Report</h1>
          <p className="text-sm text-slate-600 mt-1">{userInfo.personName} · {userInfo.companyName}</p>
          {adminUnlocked && !userInfo.isExpertReview && (
            <span className="inline-block mt-2 text-xs px-2.5 py-1 rounded-full border border-violet-300 bg-violet-50 text-violet-800 font-semibold">
              Admin View — full technical report
            </span>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8 space-y-10">
        {!userInfo.isExpertReview && (
          <section className="rounded-2xl border-2 border-violet-200 bg-violet-50/40 p-6 shadow-sm space-y-3">
            <h2 className="text-sm font-bold text-violet-900 uppercase tracking-wider">Administrator Access</h2>
            {adminUnlocked ? (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-slate-700 flex-1 min-w-[200px]">
                  Technical details are visible. Export the full report with marks, resilience metrics, and scoring for your analysis.
                </p>
                <button
                  type="button"
                  onClick={() => setAdminUnlocked(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Exit Admin View
                </button>
              </div>
            ) : showAdminPrompt ? (
              <div className="space-y-3 max-w-md">
                <p className="text-sm text-slate-600">
                  Enter the admin password to reveal marks, resilience metrics, and full technical details on this report.
                </p>
                <input
                  type="password"
                  value={adminPassword}
                  onChange={e => { setAdminPassword(e.target.value); setAdminError(''); }}
                  placeholder="Admin password"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
                  onKeyDown={e => e.key === 'Enter' && handleAdminUnlock()}
                />
                {adminError && <p className="text-xs text-red-600">{adminError}</p>}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleAdminUnlock}
                    className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-500"
                  >
                    Unlock Admin View
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowAdminPrompt(false); setAdminPassword(''); setAdminError(''); }}
                    className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-600"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-slate-600 flex-1 min-w-[200px]">
                  Need the full technical report for analysis? Unlock admin view to see marks, scoring, and resilience details.
                </p>
                <button
                  type="button"
                  onClick={() => setShowAdminPrompt(true)}
                  className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-500"
                >
                  View in Admin Mode
                </button>
              </div>
            )}
          </section>
        )}

        <section className="rounded-2xl border-2 border-cyan-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Export Report</h2>
          <p className="text-xs text-slate-600">
            {showDetails
              ? 'Full exports include posture score, marks, actionables with technical mappings, responses, roadmap, and flowchart.'
              : 'Exports include action items, your answers, roadmap, and flowchart. Unlock admin view for the complete technical report.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={exporting} onClick={() => runExport('pdf')}
              className="px-4 py-2 rounded-lg bg-cyan-600 text-white text-sm font-semibold hover:bg-cyan-500 disabled:opacity-50">
              {showDetails ? 'Export Full Technical PDF' : 'Export PDF'}
            </button>
            <button type="button" disabled={exporting} onClick={() => runExport('responses')}
              className="px-4 py-2 rounded-lg border border-violet-300 bg-violet-50 text-violet-800 text-sm font-medium disabled:opacity-50">
              Export Responses PDF
            </button>
            <Link to="/flowchart" className="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50">
              Tool logic reference
            </Link>
            <button type="button" onClick={() => { reset(); navigate('/'); }}
              className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium">
              New assessment
            </button>
          </div>
        </section>

        <div id="export-summary-block" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {!userInfo.isExpertReview ? (
            <ReportPanel
              report={seReport}
              title={reportTitle}
              roadmapId="roadmap-se"
              postureId="posture-se"
              exportSectionId="report-se"
              showDetails={showDetails}
            />
          ) : (
            <div className="space-y-6">
              <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit flex-wrap">
                {(['retail', 'software', 'factory'] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setExpertTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                      expertTab === tab ? 'bg-white shadow text-slate-900' : 'text-slate-600'
                    }`}
                  >
                    {tab} — Tier {expertReports[tab].tier}
                  </button>
                ))}
              </div>
              <ReportPanel
                report={expertReports[expertTab]}
                title={reportTitle}
                roadmapId={`roadmap-${expertTab}`}
                postureId={`posture-${expertTab}`}
                exportSectionId={`report-${expertTab}`}
                showDetails
              />
            </div>
          )}
        </div>

        {userInfo.isExpertReview && (
          <section className="rounded-2xl border border-purple-200 bg-white p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Final Overall Review</h2>
            <textarea
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Overall Tool Review"
              rows={3}
              value={overallExpertReview.overallToolReview ?? ''}
              onChange={e => setOverallExpertReview({ ...overallExpertReview, overallToolReview: e.target.value })}
            />
            <textarea
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Expert Recommendation"
              rows={2}
              value={overallExpertReview.expertRecommendation ?? ''}
              onChange={e => setOverallExpertReview({ ...overallExpertReview, expertRecommendation: e.target.value })}
            />
            <textarea
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              placeholder="Validation Notes"
              rows={2}
              value={overallExpertReview.validationNotes ?? ''}
              onChange={e => setOverallExpertReview({ ...overallExpertReview, validationNotes: e.target.value })}
            />
            {(['GENERAL', 'RETAIL', 'SOFTWARE', 'FACTORY'] as const).map(mod => (
              categoryReviews[mod]?.overallReview && (
                <div key={mod} className="text-sm text-slate-700 border-t pt-2">
                  <strong>{mod} review:</strong> {categoryReviews[mod]?.overallReview}
                </div>
              )
            ))}
          </section>
        )}
      </main>

      <div className="fixed left-[-10000px] top-0" aria-hidden>
        {pdfReports.map(({ report, prefix }) => (
          <div key={prefix} className="mb-20">
            <RoadmapFlow report={report} elementId={`roadmap-${prefix}`} />
            <PostureFlowchart report={report} elementId={`posture-${prefix}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
