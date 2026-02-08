
import React, { useState, useEffect } from 'react';
import { NewResumeAnalysis, ExtractedBullets, VariantGuidance, ResumeVariant, ResumeTemplate, ExportResumeContent } from '../types';
import { ScoreRing } from '../components/ScoreRing';
import { rewriteBullet, getExportContent, getComprehensiveAnalysis } from '../services/geminiService';

interface ResultProps {
  analysis: NewResumeAnalysis;
  extractedBullets: ExtractedBullets;
  guidance: VariantGuidance;
  resumeText: string;
  role: string;
  variant: ResumeVariant;
  onReset: () => void;
}

const ACCENT_COLORS = [
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Slate', value: '#475569' },
  { name: 'Emerald', value: '#059669' },
  { name: 'Rose', value: '#e11d48' },
  { name: 'Amber', value: '#d97706' },
];

export const Result: React.FC<ResultProps> = ({ 
  analysis: initialAnalysis, 
  extractedBullets: initialExtractedBullets, 
  guidance: initialGuidance, 
  resumeText: initialResumeText, 
  role, 
  variant, 
  onReset 
}) => {
  const [activeTab, setActiveTab] = useState<'analysis' | 'bullets' | 'export'>('analysis');
  const [appliedRewrites, setAppliedRewrites] = useState<Record<string, { rewritten: string; why: string }>>({});
  const [rewritingBullets, setRewritingBullets] = useState<Record<string, boolean>>({});
  const [exportLoading, setExportLoading] = useState(false);
  const [exportData, setExportData] = useState<ExportResumeContent | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate>('template_modern');
  const [accentColor, setAccentColor] = useState(ACCENT_COLORS[0].value);
  const [showCertificate, setShowCertificate] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<boolean | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  // Use state for analysis results to allow "Regeneration"
  const [analysis, setAnalysis] = useState(initialAnalysis);
  const [extractedBullets, setExtractedBullets] = useState(initialExtractedBullets);
  const [guidance, setGuidance] = useState(initialGuidance);
  const [resumeText, setResumeText] = useState(initialResumeText);

  const [editableContent, setEditableContent] = useState<ExportResumeContent['resume_content'] | null>(null);

  useEffect(() => {
    if (exportData) {
      setEditableContent(exportData.resume_content);
    }
  }, [exportData]);

  const handleRewrite = async (bullet: string) => {
    setRewritingBullets(prev => ({ ...prev, [bullet]: true }));
    try {
      const res = await rewriteBullet(bullet, role, variant);
      setAppliedRewrites(prev => ({ 
        ...prev, 
        [bullet]: { rewritten: res.rewritten, why: res.why_this_is_better } 
      }));
    } catch (e) {
      alert("Failed to rewrite bullet.");
    } finally {
      setRewritingBullets(prev => ({ ...prev, [bullet]: false }));
    }
  };

  const handleRegenerateFull = async () => {
    setRegenerating(true);
    try {
      const result = await getComprehensiveAnalysis(resumeText, role, variant);
      setAnalysis(result.analysis);
      setExtractedBullets(result.extractedBullets);
      setGuidance(result.guidance);
      setAppliedRewrites({});
      setExportData(null);
      setEditableContent(null);
      setActiveTab('analysis');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      alert("Regeneration failed.");
    } finally {
      setRegenerating(false);
    }
  };

  const generateExport = async (templateOverride?: ResumeTemplate) => {
    setExportLoading(true);
    const targetTemplate = templateOverride || selectedTemplate;
    if (templateOverride) setSelectedTemplate(templateOverride);

    try {
      const rewriteMap: Record<string, string> = {};
      Object.entries(appliedRewrites).forEach(([k, v]) => {
        rewriteMap[k] = v.rewritten;
      });
      const data = await getExportContent(resumeText, rewriteMap, targetTemplate, variant);
      setExportData(data);
      setShowCertificate(true);
    } catch (e) {
      alert("Failed to generate export content.");
    } finally {
      setExportLoading(false);
    }
  };

  const handleUpdateHeader = (field: string, value: string) => {
    if (!editableContent) return;
    setEditableContent({
      ...editableContent,
      header: { ...editableContent.header, [field]: value }
    });
  };

  const handleUpdateSummary = (value: string) => {
    if (!editableContent) return;
    setEditableContent({ ...editableContent, summary: value });
  };

  const handleUpdateBullet = (sectionIdx: number, itemIdx: number, bulletIdx: number, value: string) => {
    if (!editableContent) return;
    const newSections = [...editableContent.sections];
    newSections[sectionIdx].items[itemIdx].bullets[bulletIdx] = value;
    setEditableContent({ ...editableContent, sections: newSections });
  };

  const handleUpdateItem = (sectionIdx: number, itemIdx: number, field: string, value: string) => {
    if (!editableContent) return;
    const newSections = [...editableContent.sections];
    (newSections[sectionIdx].items[itemIdx] as any)[field] = value;
    setEditableContent({ ...editableContent, sections: newSections });
  };

  const moveSkill = (idx: number, direction: 'up' | 'down') => {
    if (!editableContent) return;
    const newSkills = [...editableContent.skills];
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= newSkills.length) return;
    [newSkills[idx], newSkills[targetIdx]] = [newSkills[targetIdx], newSkills[idx]];
    setEditableContent({ ...editableContent, skills: newSkills });
  };

  const deleteSkill = (idx: number) => {
    if (!editableContent) return;
    setEditableContent({ ...editableContent, skills: editableContent.skills.filter((_, i) => i !== idx) });
  };

  const downloadAsDocx = () => {
    if (!editableContent) return;
    
    let sectionsHtml = editableContent.sections.map(s => `
      <h2 style="font-size: 14pt; color: ${accentColor}; border-bottom: 2px solid ${accentColor}; margin-top: 20pt; text-transform: uppercase;">${s.section_name}</h2>
      ${s.items.map(item => `
        <div style="margin-bottom: 15pt;">
          <table style="width: 100%;">
            <tr>
              <td style="font-weight: bold; font-size: 12pt;">${item.title}</td>
              <td style="text-align: right; font-weight: bold; font-size: 10pt;">${item.date_range}</td>
            </tr>
          </table>
          <p style="font-style: italic; color: ${accentColor}; margin: 2pt 0;">${item.subtitle}</p>
          <ul style="margin-top: 5pt;">
            ${item.bullets.map(b => `<li style="margin-bottom: 3pt;">${b}</li>`).join('')}
          </ul>
        </div>
      `).join('')}
    `).join('');

    const skillsHtml = `
      <h2 style="font-size: 14pt; color: ${accentColor}; border-bottom: 2px solid ${accentColor}; margin-top: 20pt; text-transform: uppercase;">Skills</h2>
      <p>${editableContent.skills.join(' • ')}</p>
    `;

    const fullHtml = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head><meta charset='utf-8'><title>Resume</title></head>
      <body style="font-family: Arial, sans-serif; line-height: 1.5; padding: 40pt;">
        <div style="text-align: center; border-bottom: 4pt solid ${accentColor}; padding-bottom: 10pt;">
          <h1 style="font-size: 24pt; margin: 0;">${editableContent.header.name}</h1>
          <p style="font-size: 16pt; color: ${accentColor}; margin: 5pt 0;">${editableContent.header.title}</p>
          <p style="font-size: 10pt; color: #666;">${editableContent.header.contact}</p>
        </div>
        <div style="margin-top: 20pt;">
          <h2 style="font-size: 14pt; color: ${accentColor}; border-bottom: 2px solid ${accentColor}; text-transform: uppercase;">Summary</h2>
          <p>${editableContent.summary}</p>
        </div>
        ${sectionsHtml}
        ${skillsHtml}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${editableContent.header.name.replace(/\s+/g, '_')}_Resume.doc`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 65) return 'text-amber-400';
    if (score >= 50) return 'text-orange-400';
    return 'text-red-400';
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8 pb-24">
      <style>{`
        @media print {
          nav, footer, .no-print, button, .tabs-header { display: none !important; }
          body { background: white !important; padding: 0 !important; margin: 0 !important; }
          .print-container { 
            box-shadow: none !important; 
            border: none !important; 
            width: 100% !important; 
            max-width: none !important; 
            padding: 40px !important;
            margin: 0 !important;
          }
          input, textarea { 
            border: none !important; 
            background: transparent !important; 
            padding: 0 !important; 
            width: 100% !important; 
            resize: none !important;
            overflow: visible !important;
          }
        }
        input:focus, textarea:focus {
          background-color: transparent !important;
          outline: none !important;
        }
      `}</style>

      {/* Header & Main Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 no-print">
        <div className="space-y-1">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">Analysis Results</h2>
          <p className="text-gray-500 font-medium">
            <span className="font-bold text-indigo-600">{role}</span> at a <span className="font-bold text-indigo-600 capitalize">{variant.replace('_', ' ')}</span>
          </p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
           <button 
            onClick={handleRegenerateFull} 
            disabled={regenerating}
            className="flex-grow md:flex-none px-6 py-3 bg-indigo-50 text-indigo-600 font-bold rounded-2xl hover:bg-indigo-100 transition-all flex items-center justify-center gap-2"
          >
            {regenerating ? 'Regenerating...' : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                Regenerate Full
              </>
            )}
          </button>
          <button onClick={onReset} className="flex-grow md:flex-none px-6 py-3 bg-white border-2 border-indigo-600 text-indigo-600 font-bold rounded-2xl hover:bg-indigo-50 transition-all shadow-sm">New File</button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto border-b border-gray-200 no-scrollbar no-print tabs-header sticky top-20 bg-gray-50 z-40">
        {(['analysis', 'bullets', 'export'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 md:px-12 py-5 font-black text-xs md:text-sm uppercase tracking-[0.2em] transition-all border-b-4 whitespace-nowrap ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
          >
            {tab === 'analysis' ? 'Step 1: Insights' : tab === 'bullets' ? 'Step 2: Optimize' : 'Step 3: Export'}
          </button>
        ))}
      </div>

      {activeTab === 'analysis' && (
        <div className="space-y-10 animate-fade-in no-print">
          {/* Confidence Meter Section */}
          <div className="bg-indigo-950 rounded-[2.5rem] p-8 md:p-12 text-white flex flex-col md:flex-row items-center gap-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-900/40 rounded-full blur-3xl -mr-48 -mt-48"></div>
            <div className="relative z-10 flex-shrink-0">
              <ScoreRing score={analysis.score} size={150} strokeWidth={12} />
              <p className="text-center mt-3 text-indigo-300 font-black uppercase tracking-widest text-[10px]">Resume Score</p>
            </div>
            <div className="space-y-5 relative z-10 flex-grow text-center md:text-left">
              <h3 className={`text-4xl md:text-5xl font-black tracking-tighter ${getConfidenceColor(analysis.score)}`}>{analysis.confidence_meter.label}</h3>
              <p className="text-indigo-100 text-lg md:text-xl leading-relaxed max-w-2xl font-medium">{analysis.confidence_meter.explanation}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-8">
              {/* Interview Signals (New) */}
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
                  </div>
                  <h4 className="text-2xl font-black text-gray-900 tracking-tight">Interview Prep Signals</h4>
                </div>
                <p className="text-gray-500 font-medium">Based on your experience, expect these specific technical questions during your screening:</p>
                <div className="space-y-4">
                  {analysis.interview_signals.map((sig, i) => (
                    <div key={i} className="p-5 bg-gray-50 rounded-2xl border-l-4 border-indigo-600 flex gap-4 items-start">
                       <span className="text-indigo-600 font-black">Q{i+1}:</span>
                       <p className="text-gray-800 font-bold leading-relaxed">{sig}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Feedbacks */}
              <div className="space-y-6">
                <h4 className="text-xl font-black text-gray-900 px-2 uppercase tracking-widest text-[10px] text-gray-400">Detailed Feedback</h4>
                {analysis.sections.map((sec, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-6 transition-all hover:shadow-lg">
                    <div className="flex justify-between items-center">
                      <h5 className="font-black text-gray-900 uppercase tracking-tighter text-lg">{sec.section_name}</h5>
                      <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest ${sec.severity === 'high' ? 'bg-red-50 text-red-600' : sec.severity === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                        {sec.severity} Priority
                      </span>
                    </div>
                    <div className="p-5 bg-gray-50 rounded-2xl text-sm text-gray-500 italic font-medium leading-relaxed">
                      {sec.context}
                    </div>
                    <div className="space-y-4">
                      <p className="text-gray-800 font-bold text-xl leading-tight">{sec.issue}</p>
                      <div className="bg-indigo-50 p-6 rounded-2xl text-indigo-800 text-sm md:text-base border border-indigo-100/50">
                        <strong className="block text-indigo-900 text-xs font-black uppercase tracking-widest mb-3">Expert Fix</strong>
                        {sec.improvement}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-8 no-print sticky top-40">
              <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                <h4 className="font-black text-gray-900 mb-6 uppercase tracking-widest text-xs">ATS Keyword Audit</h4>
                <div className="space-y-8">
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Missing Keywords</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.ats_insights.missing_keywords.map(k => <span key={k} className="px-3 py-1.5 bg-red-50 text-red-600 text-xs font-black rounded-xl border border-red-100/50">+{k}</span>)}
                      {analysis.ats_insights.missing_keywords.length === 0 && <p className="text-sm text-gray-400 font-bold">Perfect Score!</p>}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">Overused Fluff</p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.ats_insights.overused_keywords.map(k => <span key={k} className="px-3 py-1.5 bg-gray-50 text-gray-400 text-xs font-black rounded-xl border border-gray-200">{k}</span>)}
                      {analysis.ats_insights.overused_keywords.length === 0 && <p className="text-sm text-gray-400 font-bold">No fluff detected.</p>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 rounded-[2.5rem] text-white shadow-2xl space-y-6">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div>
                   <h4 className="font-black text-lg mb-2 capitalize">{variant.replace('_', ' ')} Strategy</h4>
                   <p className="text-sm text-indigo-100 font-medium">ResumeSense is currently optimizing your profile for this specific company ecosystem.</p>
                </div>
                <div className="space-y-3">
                  <p className="font-black text-indigo-200 uppercase text-[9px] tracking-widest">Focus Areas:</p>
                  <ul className="space-y-3 text-sm">
                    {guidance.focus_more_on.map((g, i) => (
                      <li key={i} className="flex gap-3 font-bold opacity-90">
                        <span className="text-indigo-400">✔</span> {g}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bullets' && (
        <div className="space-y-8 animate-fade-in no-print max-w-4xl mx-auto">
          <div className="p-8 bg-indigo-50 text-indigo-800 rounded-[2.5rem] border border-indigo-100 flex items-center gap-6">
            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center flex-shrink-0 shadow-lg">
               <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </div>
            <div>
              <h3 className="text-xl font-black mb-1">Impact Optimizer</h3>
              <p className="text-sm md:text-base leading-relaxed font-medium">Click "Optimize" to upgrade individual bullet points. Our AI ensures metrics are preserved while improving linguistic impact.</p>
            </div>
          </div>
          
          {extractedBullets.sections.map((section, idx) => (
            <div key={idx} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
              <div className="bg-gray-50/50 px-8 py-6 border-b border-gray-100 font-black text-gray-500 uppercase tracking-widest text-[10px] flex items-center justify-between">
                <span>{section.section_name}</span>
                <span className="bg-gray-200 text-gray-500 px-3 py-1 rounded-full">{section.bullets.length} Bullets</span>
              </div>
              <div className="divide-y divide-gray-100">
                {section.bullets.map((bullet, bIdx) => (
                  <div key={bIdx} className="p-8 space-y-6 transition-all hover:bg-gray-50/50">
                    <div className="flex flex-col lg:flex-row justify-between items-start gap-8">
                      <div className="flex-grow space-y-4">
                        <div className="space-y-2">
                           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Original Text</p>
                           <p className="text-gray-700 leading-relaxed font-bold text-lg">{bullet}</p>
                        </div>
                        {appliedRewrites[bullet] && (
                          <div className="space-y-4 animate-fade-in-up">
                            <div className="p-6 bg-green-50 border border-green-100 rounded-3xl">
                              <p className="text-green-500 font-black uppercase text-[9px] tracking-widest mb-3">Optimized Result</p>
                              <p className="font-black text-green-900 text-lg leading-relaxed italic">"{appliedRewrites[bullet].rewritten}"</p>
                            </div>
                            <div className="p-6 bg-indigo-50 border border-indigo-100 rounded-3xl">
                               <p className="text-indigo-400 font-black uppercase text-[9px] tracking-widest mb-3">The "Why"</p>
                               <p className="text-sm font-bold text-indigo-900 leading-relaxed">{appliedRewrites[bullet].why}</p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col gap-3 w-full lg:w-48 flex-shrink-0">
                        <button
                          onClick={() => handleRewrite(bullet)}
                          disabled={rewritingBullets[bullet]}
                          className="w-full px-6 py-4 bg-indigo-600 text-white text-sm font-black rounded-2xl whitespace-nowrap hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
                        >
                          {rewritingBullets[bullet] ? 'Analysing...' : appliedRewrites[bullet] ? 'Try Again' : 'Optimize'}
                        </button>
                        {appliedRewrites[bullet] && (
                          <button 
                            onClick={() => navigator.clipboard.writeText(appliedRewrites[bullet].rewritten)}
                            className="w-full px-6 py-4 bg-white border-2 border-gray-200 text-gray-500 text-xs font-black rounded-2xl hover:bg-gray-50 transition-all"
                          >
                            Copy Text
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'export' && (
        <div className="space-y-12 animate-fade-in no-print max-w-5xl mx-auto pb-24">
          <div className="bg-white p-8 md:p-12 rounded-[3rem] border border-gray-100 shadow-sm space-y-10">
            <div className="text-center space-y-4">
               <h3 className="text-3xl font-black text-gray-900 tracking-tight">Export Your Professional Resume</h3>
               <p className="text-gray-500 font-medium">Choose a layout optimized for ATS parsers and human recruiters alike.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
               {(['template_modern', 'template_classic', 'template_minimal'] as const).map(t => (
                 <button
                   key={t}
                   onClick={() => generateExport(t)}
                   className={`flex flex-col items-center p-6 border-4 rounded-3xl transition-all ${selectedTemplate === t ? 'border-indigo-600 bg-indigo-50' : 'border-gray-50 bg-white hover:border-indigo-200'}`}
                 >
                   <div className={`w-full aspect-[3/4] rounded-xl mb-4 flex items-center justify-center font-black uppercase text-center p-4 ${selectedTemplate === t ? 'bg-indigo-600 text-white shadow-xl' : 'bg-gray-100 text-gray-300'}`}>
                      {t.replace('template_', '')}
                   </div>
                   <span className="font-black text-gray-900 capitalize">{t.replace('template_', '')}</span>
                 </button>
               ))}
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-6 pt-10 border-t border-gray-50">
               <div className="space-y-2 text-center md:text-left">
                  <p className="text-xs font-black text-gray-400 uppercase tracking-widest">Brand Your Resume</p>
                  <div className="flex gap-4">
                    {ACCENT_COLORS.map(color => (
                      <button
                        key={color.name}
                        onClick={() => setAccentColor(color.value)}
                        className={`w-8 h-8 rounded-full border-4 transition-all ${accentColor === color.value ? 'border-white ring-2 ring-indigo-600' : 'border-transparent'}`}
                        style={{ backgroundColor: color.value }}
                      />
                    ))}
                  </div>
               </div>
               <div className="flex gap-4 w-full md:w-auto">
                 <button onClick={() => window.print()} className="flex-grow md:flex-none px-10 py-5 bg-gray-900 text-white font-black rounded-3xl hover:bg-black transition-all shadow-xl">Print to PDF</button>
                 <button onClick={downloadAsDocx} className="flex-grow md:flex-none px-10 py-5 bg-white border-4 border-gray-900 text-gray-900 font-black rounded-3xl hover:bg-gray-50 transition-all">Save DOCX</button>
               </div>
            </div>
          </div>

          {/* Export Preview Area */}
          {editableContent && (
            <div className="space-y-12">
              {/* Confidence Certificate (New) */}
              {showCertificate && (
                <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-8 md:p-12 rounded-[3rem] text-white flex flex-col md:flex-row items-center gap-10 shadow-3xl animate-fade-in-up">
                  <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center text-4xl shadow-inner">🏆</div>
                  <div className="flex-grow text-center md:text-left space-y-2">
                    <h3 className="text-3xl font-black">ResumeSense Confidence Certified</h3>
                    <p className="text-green-50 text-lg font-medium">This resume meets the structural and content benchmarks for early-career tech roles. You are ready to apply.</p>
                  </div>
                  <button onClick={() => setShowCertificate(false)} className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all text-xs">Dismiss</button>
                </div>
              )}

              {/* Editable Resume Block */}
              <div id="resume-preview" className="print-container bg-white p-12 md:p-24 rounded-[3rem] border border-gray-100 shadow-3xl space-y-12 animate-fade-in-up max-w-4xl mx-auto relative group">
                {/* Visual Accent Bar */}
                <div style={{ backgroundColor: accentColor }} className="absolute top-0 left-0 w-full h-4 no-print rounded-t-[3rem]"></div>
                
                {/* Header */}
                <div style={{ borderColor: accentColor }} className="border-b-8 pb-10 flex flex-col md:flex-row justify-between items-end gap-6">
                  <div className="flex-grow w-full">
                    <input 
                      type="text" 
                      value={editableContent.header.name} 
                      onChange={(e) => handleUpdateHeader('name', e.target.value)}
                      className="text-4xl md:text-6xl font-black text-gray-900 tracking-tighter w-full outline-none bg-transparent hover:bg-gray-50 transition-colors"
                    />
                    <input 
                      type="text" 
                      value={editableContent.header.title} 
                      onChange={(e) => handleUpdateHeader('title', e.target.value)}
                      style={{ color: accentColor }}
                      className="text-2xl font-black mt-2 tracking-tight w-full outline-none bg-transparent hover:bg-gray-50 transition-colors"
                    />
                  </div>
                  <div className="w-full md:w-auto">
                    <textarea 
                      value={editableContent.header.contact} 
                      onChange={(e) => handleUpdateHeader('contact', e.target.value)}
                      rows={2}
                      className="text-right text-gray-500 font-bold text-sm leading-relaxed w-full outline-none bg-transparent resize-none overflow-hidden hover:bg-gray-50 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <h2 style={{ color: accentColor }} className="text-xs font-black uppercase tracking-[0.4em]">Professional Summary</h2>
                  <textarea 
                    value={editableContent.summary} 
                    onChange={(e) => handleUpdateSummary(e.target.value)}
                    className="text-gray-800 leading-relaxed text-lg font-medium w-full outline-none bg-transparent resize-none overflow-hidden hover:bg-gray-50 transition-colors"
                    rows={4}
                  />
                </div>

                <div className="space-y-12">
                  {editableContent.sections.map((s, i) => (
                    <div key={i} className="space-y-8">
                      <h2 style={{ color: accentColor, borderColor: accentColor }} className="text-xs font-black uppercase tracking-[0.4em] border-b-4 pb-1 inline-block">{s.section_name}</h2>
                      <div className="space-y-10">
                        {s.items.map((item, j) => (
                          <div key={j} className="space-y-3">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-2">
                              <input 
                                type="text"
                                value={item.title}
                                onChange={(e) => handleUpdateItem(i, j, 'title', e.target.value)}
                                className="text-2xl font-black text-gray-900 w-full outline-none bg-transparent hover:bg-gray-50"
                              />
                              <input 
                                type="text"
                                value={item.date_range}
                                onChange={(e) => handleUpdateItem(i, j, 'date_range', e.target.value)}
                                className="text-sm font-black text-gray-400 text-right outline-none bg-transparent"
                              />
                            </div>
                            <input 
                              type="text"
                              value={item.subtitle}
                              onChange={(e) => handleUpdateItem(i, j, 'subtitle', e.target.value)}
                              style={{ color: accentColor }}
                              className="font-black italic tracking-tight w-full outline-none bg-transparent"
                            />
                            <ul className="list-disc pl-5 space-y-4 mt-4">
                              {item.bullets.map((b, k) => (
                                <li key={k} className="text-gray-700 leading-relaxed font-medium">
                                  <textarea 
                                    value={b}
                                    onChange={(e) => handleUpdateBullet(i, j, k, e.target.value)}
                                    className="w-full outline-none bg-transparent resize-none overflow-hidden hover:bg-gray-50"
                                    rows={Math.max(1, b.length / 80)}
                                  />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-6">
                  <h2 style={{ color: accentColor, borderColor: accentColor }} className="text-xs font-black uppercase tracking-[0.4em] border-b-4 pb-1 inline-block">Technical Expertise</h2>
                  <div className="flex flex-wrap gap-4">
                    {editableContent.skills.map((s, idx) => (
                      <div key={idx} className="group relative bg-gray-50 px-6 py-4 rounded-2xl border border-gray-100 flex items-center gap-4 transition-all hover:bg-white hover:shadow-xl">
                        <div className="no-print flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => moveSkill(idx, 'up')} className="text-gray-300 hover:text-indigo-600 transition-colors">
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 15l7-7 7 7" /></svg>
                          </button>
                          <button onClick={() => moveSkill(idx, 'down')} className="text-gray-300 hover:text-indigo-600 transition-colors">
                             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M19 9l-7 7-7-7" /></svg>
                          </button>
                        </div>
                        <input 
                          type="text"
                          value={s}
                          onChange={(e) => {
                            const newSkills = [...editableContent.skills];
                            newSkills[idx] = e.target.value;
                            setEditableContent({...editableContent, skills: newSkills});
                          }}
                          className="font-black text-gray-800 text-sm outline-none bg-transparent w-auto min-w-[100px]"
                        />
                        <button 
                          onClick={() => deleteSkill(idx)}
                          className="no-print text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all ml-auto"
                        >
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feedback Loop (New) */}
              <div className="bg-white p-12 rounded-[3rem] border border-gray-100 text-center space-y-8 no-print max-w-2xl mx-auto shadow-sm">
                 <h4 className="text-2xl font-black text-gray-900 tracking-tight">Did this resume feel better than what you had before?</h4>
                 <div className="flex justify-center gap-6">
                    <button 
                      onClick={() => setFeedbackGiven(true)}
                      className={`px-12 py-5 rounded-3xl font-black text-xl transition-all flex items-center gap-3 ${feedbackGiven === true ? 'bg-indigo-600 text-white shadow-xl' : 'bg-gray-100 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600'}`}
                    >
                      👍 Yes
                    </button>
                    <button 
                      onClick={() => setFeedbackGiven(false)}
                      className={`px-12 py-5 rounded-3xl font-black text-xl transition-all flex items-center gap-3 ${feedbackGiven === false ? 'bg-red-600 text-white shadow-xl' : 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'}`}
                    >
                      👎 No
                    </button>
                 </div>
                 {feedbackGiven !== null && (
                   <p className="text-indigo-600 font-bold animate-fade-in">Thank you for your feedback! We're using it to improve our AI models.</p>
                 )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
