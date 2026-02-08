
import React, { useState } from 'react';
import { Landing } from './pages/Landing';
import { Analyze } from './pages/Analyze';
import { Result } from './pages/Result';
import { ErrorPage } from './pages/ErrorPage';
import { HowItWorks } from './pages/HowItWorks';
import { Pricing } from './pages/Pricing';
import { Resources } from './pages/Resources';
import { ResumeVariant } from './types';

enum View {
  LANDING,
  ANALYZE,
  RESULT,
  ERROR,
  HOW_IT_WORKS,
  PRICING,
  RESOURCES
}

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.LANDING);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const navigateTo = (v: View | string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (typeof v === 'string') {
      if (v === 'how-it-works') setView(View.HOW_IT_WORKS);
      else if (v === 'pricing') setView(View.PRICING);
      else if (v === 'resources') setView(View.RESOURCES);
    } else {
      setView(v);
    }
  };

  const handleAnalysisComplete = (data: any) => {
    setAnalysisData(data);
    navigateTo(View.RESULT);
  };

  const handleError = (msg: string) => {
    setErrorMsg(msg);
    navigateTo(View.ERROR);
  };

  const renderView = () => {
    switch (view) {
      case View.LANDING:
        return <Landing onStart={() => navigateTo(View.ANALYZE)} onNavigate={navigateTo} />;
      case View.ANALYZE:
        return <Analyze onAnalysisComplete={handleAnalysisComplete} onError={handleError} />;
      case View.RESULT:
        return analysisData ? (
          <Result 
            analysis={analysisData.analysis} 
            extractedBullets={analysisData.extractedBullets}
            guidance={analysisData.guidance}
            resumeText={analysisData.resumeText}
            role={analysisData.role}
            variant={analysisData.variant}
            onReset={() => navigateTo(View.ANALYZE)} 
          />
        ) : null;
      case View.ERROR:
        return <ErrorPage message={errorMsg} onRetry={() => navigateTo(View.ANALYZE)} />;
      case View.HOW_IT_WORKS:
        return <HowItWorks />;
      case View.PRICING:
        return <Pricing />;
      case View.RESOURCES:
        return <Resources />;
      default:
        return <Landing onStart={() => navigateTo(View.ANALYZE)} onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 no-print">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigateTo(View.LANDING)}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Resume<span className="text-indigo-600">Sense</span></h1>
          </div>
          <div className="hidden md:flex items-center gap-8 font-black text-xs uppercase tracking-widest text-gray-400">
             <button onClick={() => navigateTo(View.HOW_IT_WORKS)} className="hover:text-indigo-600 transition-colors">How it works</button>
             <button onClick={() => navigateTo(View.PRICING)} className="hover:text-indigo-600 transition-colors">Pricing</button>
             <button onClick={() => navigateTo(View.RESOURCES)} className="hover:text-indigo-600 transition-colors">Resources</button>
             <button onClick={() => navigateTo(View.ANALYZE)} className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-indigo-700 transition-all">Analyze Resume</button>
          </div>
        </div>
      </nav>
      <main className="flex-grow">{renderView()}</main>
      <footer className="bg-white border-t border-gray-100 py-12 text-center text-gray-400 text-xs no-print">
        © {new Date().getFullYear()} ResumeSense | AI-Powered Career Growth
      </footer>
    </div>
  );
};

export default App;
