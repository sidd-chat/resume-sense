
import React, { useState, useRef } from 'react';
import { TARGET_ROLES, VARIANTS, ResumeVariant } from '../types';
import { extractTextFromPdf } from '../services/pdfService';
import { getComprehensiveAnalysis } from '../services/geminiService';

interface AnalyzeProps {
  onAnalysisComplete: (data: {
    resumeText: string;
    role: string;
    variant: ResumeVariant;
    analysis: any;
    extractedBullets: any;
    guidance: any;
  }) => void;
  onError: (msg: string) => void;
}

export const Analyze: React.FC<AnalyzeProps> = ({ onAnalysisComplete, onError }) => {
  const [file, setFile] = useState<File | null>(null);
  const [role, setRole] = useState(TARGET_ROLES[0]);
  const [variant, setVariant] = useState<ResumeVariant>('product_company');
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (selected: File) => {
    if (selected.type !== 'application/pdf') {
      onError("Please upload a PDF file.");
      return;
    }
    setFile(selected);
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    try {
      setStatusText('Reading PDF...');
      const text = await extractTextFromPdf(file);
      setStatusText('AI Evaluation in progress...');
      const result = await getComprehensiveAnalysis(text, role, variant);
      onAnalysisComplete({
        resumeText: text,
        role,
        variant,
        ...result
      });
    } catch (err: any) {
      console.error(err);
      onError(err.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
      setStatusText('');
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-gray-100 space-y-10">
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-black text-gray-900 tracking-tight">Upload Resume</h2>
          <p className="text-gray-500 font-medium">Drag your PDF here or click to browse.</p>
        </div>
        
        <div className="space-y-8">
          <div 
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-4 border-dashed rounded-[2rem] p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${
              isDragging ? 'border-indigo-600 bg-indigo-50 scale-[1.02]' : 
              file ? 'border-indigo-500 bg-indigo-50/50' : 'border-gray-200 hover:border-indigo-300'
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".pdf" 
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} 
            />
            <div className={`w-20 h-20 rounded-3xl flex items-center justify-center mb-6 shadow-lg transition-transform ${isDragging ? 'scale-110' : ''} ${file ? 'bg-indigo-600 text-white' : 'bg-gray-50 text-gray-300'}`}>
               <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
            </div>
            <p className="text-xl font-bold text-gray-700">{file ? file.name : 'Select PDF File'}</p>
            {!file && <p className="text-sm text-gray-400 mt-2">Max size: 10MB</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Target Role</label>
              <div className="relative">
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-600 transition-all font-bold text-gray-700 appearance-none cursor-pointer">
                  {TARGET_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">Company Type</label>
              <div className="relative">
                <select value={variant} onChange={(e) => setVariant(e.target.value as ResumeVariant)} className="w-full p-4 bg-gray-50 border-2 border-gray-100 rounded-2xl outline-none focus:border-indigo-600 transition-all font-bold text-gray-700 appearance-none cursor-pointer">
                  {Object.entries(VARIANTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="w-full py-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-300 text-white text-2xl font-black rounded-3xl shadow-xl shadow-indigo-100 transition-all transform active:scale-95 flex items-center justify-center gap-4"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-7 w-7 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                {statusText}
              </>
            ) : 'Start Full Analysis'}
          </button>
        </div>
      </div>
    </div>
  );
};
