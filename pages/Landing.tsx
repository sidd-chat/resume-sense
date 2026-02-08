
import React from 'react';

interface LandingProps {
  onStart: () => void;
  onNavigate: (view: any) => void;
}

export const Landing: React.FC<LandingProps> = ({ onStart, onNavigate }) => {
  return (
    <div className="flex flex-col animate-fade-in">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center py-20 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto text-center space-y-12">
        <div className="inline-flex items-center justify-center p-2 px-6 bg-indigo-50 rounded-full border border-indigo-100 mb-4">
          <span className="text-indigo-600 text-sm font-bold tracking-tight flex items-center gap-2">
             <span className="flex h-2 w-2 rounded-full bg-indigo-600 animate-pulse"></span>
             98% Improvement Reported by Freshers
          </span>
        </div>
        
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-gray-900 leading-[1.05]">
          Build a Resume That <br/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Recruiters Can't Ignore.</span>
        </h1>
        
        <p className="max-w-3xl mx-auto text-lg md:text-2xl text-gray-500 font-medium leading-relaxed">
          The average recruiter spends 6 seconds on your resume. Our Gemini-powered engine spends seconds making it un-ignorable. High-impact feedback, ATS optimization, and professional templates designed for the next generation of tech talent.
        </p>

        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center pt-4">
          <button
            onClick={onStart}
            className="w-full sm:w-auto px-12 py-6 bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-black rounded-3xl shadow-2xl shadow-indigo-100 transition-all transform hover:-translate-y-1 active:scale-95"
          >
            Start My Analysis — It's Free
          </button>
          <button
            onClick={() => onNavigate('how-it-works')}
            className="w-full sm:w-auto px-12 py-6 bg-white border-4 border-gray-100 text-gray-700 text-xl font-black rounded-3xl hover:bg-gray-50 hover:border-gray-200 transition-all"
          >
            How it Works
          </button>
        </div>
      </section>

      {/* Social Proof */}
      <section className="bg-white py-16 border-y border-gray-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col items-center text-center">
          <p className="text-xs font-black uppercase text-gray-400 tracking-[0.2em] mb-8">Trusted by students from</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-30 grayscale items-center">
            <span className="text-2xl font-black">UNIVERSITY OF TECH</span>
            <span className="text-2xl font-black">CODELABS</span>
            <span className="text-2xl font-black">DEV ACADEMY</span>
            <span className="text-2xl font-black">OPEN SOURCE CORP</span>
            <span className="text-2xl font-black">STARTUP HUB</span>
          </div>
        </div>
      </section>

      {/* Features Detail */}
      <section className="py-24 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter leading-tight">
              AI Insights That Go <br/>
              Beyond Simple Keywords.
            </h2>
            <p className="text-xl text-gray-500 leading-relaxed font-medium">
              We use Gemini's native reasoning to understand the context of your projects. It's not just about "React"; it's about how you used React to solve a business problem.
            </p>
            <ul className="space-y-6">
              <li className="flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">Semantic Section Scoring</h4>
                  <p className="text-gray-500 text-sm">Every section is evaluated on relevance, impact, and clarity.</p>
                </div>
              </li>
              <li className="flex gap-4">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">One-Click Bullet Optimization</h4>
                  <p className="text-gray-500 text-sm">Turn vague bullets into powerful, metric-driven statements.</p>
                </div>
              </li>
            </ul>
            <button onClick={onStart} className="px-8 py-4 bg-gray-900 text-white font-black rounded-2xl hover:bg-black transition-all shadow-xl">Try Analyzer Now</button>
          </div>
          <div className="relative">
             <div className="bg-white p-8 rounded-[3rem] shadow-2xl border border-gray-100 scale-105 rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="space-y-4">
                  <div className="h-4 bg-gray-100 rounded-full w-3/4"></div>
                  <div className="h-4 bg-indigo-50 rounded-full w-full"></div>
                  <div className="h-4 bg-gray-100 rounded-full w-5/6"></div>
                  <div className="pt-4 border-t border-gray-50">
                    <div className="text-xs font-black text-indigo-600 mb-2">AI REWRITE SUGGESTION:</div>
                    <div className="p-4 bg-indigo-50 rounded-2xl text-sm font-bold text-indigo-900 italic">
                      "Engineered a high-performance React dashboard with 40% faster rendering using memoization and virtualized lists."
                    </div>
                  </div>
                </div>
             </div>
             <div className="absolute -bottom-10 -left-10 bg-green-500 text-white p-6 rounded-[2rem] shadow-xl flex items-center gap-4">
                <div className="text-3xl">🚀</div>
                <div>
                  <p className="text-xs font-bold uppercase opacity-80">Score Boost</p>
                  <p className="text-xl font-black">+24 Points</p>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto text-center space-y-16">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">Success Stories</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { name: "Rahul S.", role: "SDE Intern @ BigTech", text: "I was getting zero callbacks. ResumeSense identified my missing keywords and helped me rewrite my projects. 2 weeks later, I signed my offer!" },
              { name: "Anita K.", role: "Frontend Dev @ Startup", text: "The Interview Prep signals were spot on. I was asked exactly what the AI predicted about my React state management choices." },
              { name: "James L.", role: "Junior Data Analyst", text: "The confidence certificate actually helped me feel ready to apply. It sounds minor, but it changed my mindset." }
            ].map((t, i) => (
              <div key={i} className="p-8 bg-gray-50 rounded-[2.5rem] border border-gray-100 text-left space-y-6">
                <div className="text-3xl text-indigo-600">"</div>
                <p className="text-lg text-gray-700 font-medium italic leading-relaxed">{t.text}</p>
                <div>
                  <p className="font-black text-gray-900">{t.name}</p>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto bg-indigo-600 rounded-[3rem] p-12 md:p-20 text-center text-white space-y-10 shadow-3xl shadow-indigo-200">
           <h2 className="text-4xl md:text-6xl font-black tracking-tighter">Ready to Get Hired?</h2>
           <p className="text-xl md:text-2xl text-indigo-100 font-medium">Join 10,000+ early career professionals who have optimized their path to a tech career.</p>
           <button onClick={onStart} className="px-12 py-6 bg-white text-indigo-600 text-xl font-black rounded-3xl shadow-xl hover:bg-gray-50 transition-all transform active:scale-95">Analyze Resume Now — It's Free</button>
           <p className="text-sm text-indigo-200 font-bold uppercase tracking-widest">No Credit Card Required • No Account Needed</p>
        </div>
      </section>
    </div>
  );
};
