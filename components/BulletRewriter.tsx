
import React, { useState } from 'react';
import { rewriteBullet } from '../services/geminiService';
// Import ResumeVariant to fix prop type and satisfy function signature
import { ResumeVariant } from '../types';

interface BulletRewriterProps {
  targetRole: string;
  // Added variant to props as it is required by rewriteBullet service
  variant: ResumeVariant;
}

export const BulletRewriter: React.FC<BulletRewriterProps> = ({ targetRole, variant }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRewrite = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      // Fix: rewriteBullet expects 3 arguments (bullet, role, variant)
      const res = await rewriteBullet(input, targetRole, variant);
      // Fix: res is an object, result state expects a string (res.rewritten)
      setResult(res.rewritten);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-indigo-100 p-6">
      <h3 className="text-lg font-semibold text-indigo-900 mb-4 flex items-center gap-2">
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        AI Bullet Optimizer
      </h3>
      <p className="text-sm text-gray-500 mb-4">
        Paste a single bullet point from your resume to see how it can be improved.
      </p>
      
      <div className="space-y-4">
        <textarea
          className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm transition-all"
          rows={3}
          placeholder="e.g., Developed a simple app for tracking habits using React."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        
        <button
          onClick={handleRewrite}
          disabled={loading || !input.trim()}
          className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Optimizing...
            </>
          ) : 'Rewrite Bullet'}
        </button>

        {result && (
          <div className="mt-6 p-4 bg-indigo-50 border border-indigo-100 rounded-lg animate-fade-in">
            <h4 className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">Suggested Version</h4>
            <p className="text-gray-800 leading-relaxed italic">"{result}"</p>
            <button 
              onClick={() => navigator.clipboard.writeText(result)}
              className="mt-3 text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1 font-medium"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5M16 5l2 2-2 2m2-2H9" />
              </svg>
              Copy to Clipboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
