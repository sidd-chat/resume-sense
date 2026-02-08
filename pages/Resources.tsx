
import React from 'react';

export const Resources: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto py-16 px-4">
      <div className="text-center space-y-4 mb-16">
        <h2 className="text-5xl font-black text-gray-900 tracking-tighter">Carrier Launchpad.</h2>
        <p className="text-xl text-gray-500 font-medium">Curated resources for early career engineers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { title: "The 2024 Tech Hiring Report", category: "Trends", icon: "📊" },
          { title: "Cracking the Front-end Interview", category: "Guides", icon: "💻" },
          { title: "Mastering System Design Basics", category: "Knowledge", icon: "🏗️" },
          { title: "Negotiating Your First Salary", category: "Advice", icon: "💰" },
          { title: "Personal Branding for Devs", category: "Branding", icon: "✨" },
          { title: "Building an Open Source Profile", category: "GitHub", icon: "📁" }
        ].map((res, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] border-2 border-gray-50 hover:border-indigo-100 hover:shadow-xl transition-all group cursor-pointer">
            <div className="text-4xl mb-4 group-hover:scale-125 transition-transform inline-block">{res.icon}</div>
            <div className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-2">{res.category}</div>
            <h3 className="text-xl font-black text-gray-900 group-hover:text-indigo-600 transition-colors">{res.title}</h3>
            <p className="text-gray-400 text-sm mt-4">Learn more →</p>
          </div>
        ))}
      </div>
    </div>
  );
};
