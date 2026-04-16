
import React from 'react';

interface HowItWorksViewProps {
  onStartRegistration?: () => void;
}

const HowItWorksView: React.FC<HowItWorksViewProps> = ({ onStartRegistration }) => {
  const steps = [
    {
      number: "01",
      title: "Join & Verify",
      description: "Apply for a professional account by uploading your Emirates ID and professional certificates. Our management team reviews every application to maintain mall exclusivity.",
      icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    },
    {
      number: "02",
      title: "Explore Catalogs",
      description: "Browse high-end furniture, lighting, and textiles from global luxury brands. Access trade-only high-res catalogs and special designer pricing for your projects.",
      icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
    },
    {
      number: "03",
      title: "Centralized Billing",
      description: "Say goodbye to managing 20 different suppliers. Purchase from multiple brands in the mall and receive one consolidated invoice managed through the Design Hub.",
      icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    },
    {
      number: "04",
      title: "Earn & Redeem",
      description: "Earn automated commissions and loyalty points on every AED spent. Track your tier progress and redeem points for exclusive VIP perks and lounge access.",
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    }
  ];

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      <div className="max-w-3xl">
        <h1 className="text-4xl font-bold text-slate-900 serif mb-4">Empowering Designer Success</h1>
        <p className="text-lg text-slate-500 leading-relaxed">
          The Design Hub is built to bridge the gap between luxury furniture brands and professional interior design studios. Here's how our ecosystem streamlines your workflow.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {steps.map((step, idx) => (
          <div key={idx} className="bg-white p-10 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl transition-all group">
            <div className="flex justify-between items-start mb-8">
              <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={step.icon} />
                </svg>
              </div>
              <span className="text-4xl font-black text-slate-100 group-hover:text-indigo-50 transition-colors font-sans">{step.number}</span>
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-4 serif">{step.title}</h3>
            <p className="text-slate-500 leading-relaxed text-sm">
              {step.description}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 rounded-[3rem] p-12 text-white overflow-hidden relative">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold serif mb-4">Ready to elevate your studio?</h2>
            <p className="text-slate-400">Join the UAE's most sophisticated trade-only network and start earning on every project.</p>
          </div>
          <button 
            onClick={onStartRegistration}
            className="px-10 py-5 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-2xl shadow-indigo-900/40 whitespace-nowrap"
          >
            Start Registration
          </button>
        </div>
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>
      </div>
    </div>
  );
};

export default HowItWorksView;
