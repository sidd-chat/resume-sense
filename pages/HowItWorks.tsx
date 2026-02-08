
import React from 'react';

export const HowItWorks: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-16 px-4">
      <div className="space-y-16 animate-fade-in">
        <div className="text-center space-y-4">
          <h2 className="text-5xl font-black text-gray-900 tracking-tighter">The Science of Selection.</h2>
          <p className="text-xl text-gray-500 font-medium">How ResumeSense bridge the gap between candidate and recruiter.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-xl">1</div>
            <h3 className="text-3xl font-black text-gray-900">Neural Semantic Parsing</h3>
            <p className="text-gray-600 leading-relaxed font-medium">We don't just read words; we understand intent. Our Gemini-powered engine breaks down your resume text into standardized professional entities—Skills, Metrics, Outcomes, and Responsibilities.</p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-xl">2</div>
            <h3 className="text-3xl font-black text-gray-900">Target Role Mapping</h3>
            <p className="text-gray-600 leading-relaxed font-medium">Your resume is compared against our database of 1,000+ job descriptions for your specific role. We look for technical keywords, seniority indicators, and industry-standard phrases that ATS systems filter for.</p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-xl">3</div>
            <h3 className="text-3xl font-black text-gray-900">Iterative Refinement</h3>
            <p className="text-gray-600 leading-relaxed font-medium">Get a "Confidence Score" and actionable feedback. Use our Bullet Point Optimizer to rewrite weak descriptions into impact statements without fabricating any data. You stay in control of the truth.</p>
          </div>
          <div className="space-y-6">
            <div className="w-12 h-12 bg-indigo-600 text-white rounded-2xl flex items-center justify-center font-black text-xl">4</div>
            <h3 className="text-3xl font-black text-gray-900">ATS-Perfect Export</h3>
            <p className="text-gray-600 leading-relaxed font-medium">Once refined, export your resume to templates optimized for machine readability. No complex columns or graphics that confuse older ATS systems, just clean, high-impact presentation.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
