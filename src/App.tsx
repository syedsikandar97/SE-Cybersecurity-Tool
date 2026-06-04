import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IntroductionPage from './pages/IntroductionPage';
import QuestionnairePage from './pages/QuestionnairePage';
import ResultsPage from './pages/ResultsPage';
import FlowchartPage from './pages/FlowchartPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"            element={<IntroductionPage />} />
        <Route path="/questionnaire" element={<QuestionnairePage />} />
        <Route path="/results"     element={<ResultsPage />} />
        <Route path="/flowchart"   element={<FlowchartPage />} />
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
