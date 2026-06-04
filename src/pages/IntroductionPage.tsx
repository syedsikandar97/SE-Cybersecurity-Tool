import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssessmentStore } from '../store/assessmentStore';
import { Sector, UserInfo } from '../engine/types';

const EXPERT_PASSWORD = 'EXPERT-VALIDATION-2026';

export default function IntroductionPage() {
  const navigate = useNavigate();
  const { setUserInfo, startModule, reset } = useAssessmentStore();

  const [personName, setPersonName] = useState('');
  const [designation, setDesignation] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [mode, setMode] = useState<'SE' | 'EXPERT'>('SE');
  const [companyType, setCompanyType] = useState<Sector | ''>('');
  const [expertPassword, setExpertPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [touched, setTouched] = useState(false);

  const handleStart = () => {
    setTouched(true);
    if (!personName.trim() || !designation.trim() || !companyName.trim()) return;
    if (mode === 'SE' && !companyType) return;

    if (mode === 'EXPERT') {
      if (expertPassword !== EXPERT_PASSWORD) {
        setPasswordError('Incorrect password. Access denied.');
        return;
      }
    }

    setPasswordError('');
    reset();

    const info: UserInfo = {
      personName: personName.trim(),
      designation: designation.trim(),
      companyName: companyName.trim(),
      companyType: mode === 'SE' ? (companyType as Sector) : null,
      isExpertReview: mode === 'EXPERT',
    };

    setUserInfo(info);
    startModule('GENERAL');
    navigate('/questionnaire');
  };

  const inputCls = (val: string) =>
    `w-full bg-white border rounded-lg px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:ring-2 focus:ring-cyan-500/40 ${
      touched && !val.trim() ? 'border-red-400' : 'border-slate-300 focus:border-cyan-500'
    }`;

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 relative">
      <div className="w-full max-w-xl space-y-8">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-cyan-300 bg-cyan-50 text-cyan-800 text-xs font-semibold tracking-wider">
            NIST CSF 1.1 · ISO/IEC 27001:2022
          </div>
          <h1 className="text-3xl font-bold text-slate-900 leading-tight">
            SE Cybersecurity<br />
            <span className="text-cyan-700">Self-Assessment Tool</span>
          </h1>
          <p className="text-slate-600 text-sm leading-relaxed max-w-md mx-auto">
            A resource-efficient assessment tool for Small Enterprises in Pakistan.
            Receive a posture score based on applicable controls only.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Your Details</h3>
            <input value={personName} onChange={e => setPersonName(e.target.value)} placeholder="Full Name *" className={inputCls(personName)} />
            <input value={designation} onChange={e => setDesignation(e.target.value)} placeholder="Designation *" className={inputCls(designation)} />
            <input value={companyName} onChange={e => setCompanyName(e.target.value)} placeholder="Company Name *" className={inputCls(companyName)} />
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Assessment Mode</h3>
            <div className="grid grid-cols-2 gap-3">
              {(['SE', 'EXPERT'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => { setMode(m); setPasswordError(''); }}
                  className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                    mode === m ? 'border-cyan-500 bg-cyan-50 text-cyan-800' : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  {m === 'SE' ? 'SE Owner' : 'Expert Validator'}
                </button>
              ))}
            </div>
          </div>

          {mode === 'SE' && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-700 uppercase tracking-wider">Business Sector</h3>
              <div className="grid grid-cols-3 gap-3">
                {([
                  { val: 'RETAIL', icon: '🛒', label: 'Retail' },
                  { val: 'SOFTWARE', icon: '💻', label: 'Software' },
                  { val: 'FACTORY', icon: '🏭', label: 'Factory' },
                ] as { val: Sector; icon: string; label: string }[]).map(({ val, icon, label }) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setCompanyType(val)}
                    className={`p-3 rounded-xl border text-xs font-medium text-center ${
                      companyType === val ? 'border-cyan-500 bg-cyan-50 text-cyan-800' : 'border-slate-200'
                    }`}
                  >
                    <div className="text-2xl mb-1">{icon}</div>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'EXPERT' && (
            <div className="space-y-2">
              <input
                type="password"
                value={expertPassword}
                onChange={e => { setExpertPassword(e.target.value); setPasswordError(''); }}
                placeholder="Expert password *"
                className={`${inputCls(expertPassword)} ${passwordError ? 'border-red-500' : ''}`}
              />
              {passwordError && <p className="text-xs text-red-600">{passwordError}</p>}
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            className="w-full py-3 rounded-xl bg-cyan-600 text-white font-semibold text-sm hover:bg-cyan-500 shadow-md"
          >
            Start Assessment →
          </button>
        </div>
      </div>

      <p className="fixed bottom-4 right-4 text-[10px] text-slate-500 max-w-[220px] text-right leading-snug">
        This is an Open Source Tool developed by Syed Muhammad Sikandar as part of his MS Thesis.
      </p>
    </div>
  );
}
