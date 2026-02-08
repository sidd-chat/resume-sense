
import React from 'react';

export const Pricing: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto py-16 px-4">
      <div className="text-center space-y-6 mb-16">
        <h2 className="text-5xl font-black text-gray-900 tracking-tighter">Simple, Transparent Pricing.</h2>
        <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">Analyze, optimize, and export. Choose the plan that fits your job search stage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
        <div className="bg-white p-10 rounded-[2.5rem] border-2 border-gray-100 space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="inline-block px-4 py-1 bg-gray-100 rounded-full text-xs font-black uppercase tracking-widest text-gray-500">Free Tier</div>
            <h3 className="text-3xl font-black text-gray-900">Starter</h3>
            <p className="text-gray-500 font-medium">Perfect for freshers exploring the job market.</p>
            <div className="text-5xl font-black">$0 <span className="text-sm font-bold text-gray-400">/ forever</span></div>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 font-medium text-gray-700">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                5 Resume Analyses per month
              </li>
              <li className="flex items-center gap-3 font-medium text-gray-700">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                ATS Keyword Insights
              </li>
              <li className="flex items-center gap-3 font-medium text-gray-400 line-through">
                Advanced Bullet Optimization
              </li>
            </ul>
          </div>
          <button className="w-full py-4 border-2 border-gray-200 rounded-2xl font-black text-gray-900 hover:bg-gray-50 transition-all">Current Plan</button>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] border-4 border-indigo-600 space-y-8 flex flex-col justify-between shadow-2xl scale-105">
          <div className="space-y-6">
            <div className="inline-block px-4 py-1 bg-indigo-100 rounded-full text-xs font-black uppercase tracking-widest text-indigo-600">Most Popular</div>
            <h3 className="text-3xl font-black text-gray-900">Career Pro</h3>
            <p className="text-gray-500 font-medium">For serious candidates applying to top tech firms.</p>
            <div className="text-5xl font-black">$19 <span className="text-sm font-bold text-gray-400">/ one-time</span></div>
            <ul className="space-y-4">
              <li className="flex items-center gap-3 font-medium text-gray-700">
                <svg className="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Unlimited Analyses
              </li>
              <li className="flex items-center gap-3 font-medium text-gray-700">
                <svg className="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Full Bullet Point Rewriter
              </li>
              <li className="flex items-center gap-3 font-medium text-gray-700">
                <svg className="w-5 h-5 text-indigo-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
                Premium ATS-Native Templates
              </li>
            </ul>
          </div>
          <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">Get Unlimited Access</button>
        </div>
      </div>
    </div>
  );
};
