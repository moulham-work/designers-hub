
import React, { useState, useRef } from 'react';
import { MOCK_BRANDS } from '../constants';
import HowItWorksView from './HowItWorksView';

interface LandingPageViewProps {
  onJoin: () => void;
}

type ViewState = 'hero' | 'benefits' | 'brands' | 'rewards' | 'how-it-works';

const LandingPageView: React.FC<LandingPageViewProps> = ({ onJoin }) => {
  const [activeView, setActiveView] = useState<ViewState>('hero');
  const [showRegForm, setShowRegForm] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    licenseNo: '',
    portfolio: ''
  });

  const [files, setFiles] = useState<{idFile: File | null, certFile: File | null}>({
    idFile: null,
    certFile: null
  });

  const idInputRef = useRef<HTMLInputElement>(null);
  const certInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!files.idFile || !files.certFile) {
      alert("Please upload both your ID and Professional Certificate for verification.");
      return;
    }
    // Simulate API call to management
    setIsSubmitted(true);
    setTimeout(() => {
      setShowRegForm(false);
    }, 5000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'idFile' | 'certFile') => {
    const file = e.target.files?.[0] || null;
    setFiles(prev => ({ ...prev, [type]: file }));
  };

  const renderHero = () => (
    <div className="animate-in fade-in zoom-in duration-700">
      <section className="relative pt-20 pb-32 px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative z-10">
            <span className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              Exclusive for Interior Designers in UAE
            </span>
            <h1 className="text-6xl lg:text-7xl font-bold text-slate-900 leading-[1.1] serif mb-8">
              Where High-End <span className="text-indigo-600 italic">Furniture</span> Meets Professional Vision.
            </h1>
            <p className="text-xl text-slate-500 mb-10 leading-relaxed max-w-lg">
              Unlock trade-only pricing, centralized AED billing across multiple luxury brands, and a tiered rewards program designed for the Middle East market.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={() => setShowRegForm(true)}
                className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all transform hover:-translate-y-1 shadow-xl shadow-slate-200"
              >
                Join the Hub Today
              </button>
              <button 
                onClick={() => setActiveView('brands')}
                className="px-8 py-4 bg-white text-slate-900 border-2 border-slate-100 rounded-2xl font-bold text-lg hover:border-indigo-100 hover:bg-indigo-50/30 transition-all"
              >
                View Partner Catalog
              </button>
            </div>
            
            <div className="mt-8 flex items-center gap-2">
              <button onClick={onJoin} className="text-[10px] text-slate-300 hover:text-indigo-400 underline uppercase tracking-widest font-bold">
                (Skip to Demo Login)
              </button>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] rounded-[2rem] overflow-hidden shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700">
              <img 
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&q=80&w=1000" 
                className="w-full h-full object-cover scale-110"
                alt="Modern Interior" 
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <div className="bg-white min-h-screen font-sans">
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto sticky top-0 bg-white/80 backdrop-blur-md z-50 border-b border-slate-50">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveView('hero')}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">DH</div>
          <span className="text-xl font-bold tracking-tight text-slate-900 serif">DesignHub</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-bold uppercase tracking-widest">
          <button 
            onClick={() => setActiveView('how-it-works')} 
            className={`transition-colors ${activeView === 'how-it-works' ? 'text-indigo-600' : 'text-slate-500 hover:text-indigo-600'}`}
          >
            How it Works
          </button>
          <button 
            onClick={() => setActiveView('brands')} 
            className={`transition-colors ${activeView === 'brands' ? 'text-indigo-600' : 'text-slate-500 hover:text-indigo-600'}`}
          >
            Brands Catalog
          </button>
          <button onClick={onJoin} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">Portal Login</button>
        </div>
      </nav>

      <main className="min-h-[80vh]">
        {activeView === 'hero' && renderHero()}
        {activeView === 'how-it-works' && (
          <div className="max-w-7xl mx-auto px-8 py-20">
            <HowItWorksView onStartRegistration={() => setShowRegForm(true)} />
          </div>
        )}
        {activeView === 'brands' && (
          <div className="max-w-7xl mx-auto px-8 py-20">
            <h2 className="text-5xl font-bold text-slate-900 serif mb-12">Partner Brands</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {MOCK_BRANDS.map(brand => (
                <div key={brand.id} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                   <img src={brand.logo} className="w-16 h-16 rounded-xl mb-6 bg-slate-50 p-2" alt="" />
                   <h3 className="text-xl font-bold mb-2">{brand.name}</h3>
                   <p className="text-slate-500 text-sm mb-6">{brand.description}</p>
                   <button onClick={() => setShowRegForm(true)} className="text-indigo-600 font-bold text-sm">Apply to view catalog →</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Registration Modal with Approval Cycle & Document Upload */}
      {showRegForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            {!isSubmitted ? (
              <div className="p-10 max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-start mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900 serif">Membership Application</h2>
                    <p className="text-slate-500 mt-2">Join Dubai's most exclusive trade network.</p>
                  </div>
                  <button onClick={() => setShowRegForm(false)} className="p-2 bg-slate-50 rounded-full text-slate-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" placeholder="Full Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                      <input required type="email" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" placeholder="Professional Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                    <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" placeholder="Design Studio Name" value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} />
                    <input required className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl" placeholder="Trade License Number (DED)" value={formData.licenseNo} onChange={e => setFormData({...formData, licenseNo: e.target.value})} />
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Required Verification Documents</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div 
                        onClick={() => idInputRef.current?.click()}
                        className={`p-4 border-2 border-dashed rounded-2xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${files.idFile ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200 hover:border-indigo-300'}`}
                      >
                        <input type="file" ref={idInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'idFile')} accept=".pdf,.jpg,.png" />
                        <svg className={`w-6 h-6 ${files.idFile ? 'text-emerald-500' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" /></svg>
                        <span className="text-[10px] font-bold text-slate-600 text-center">{files.idFile ? files.idFile.name : 'Upload Emirates ID / Passport'}</span>
                      </div>
                      <div 
                        onClick={() => certInputRef.current?.click()}
                        className={`p-4 border-2 border-dashed rounded-2xl cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${files.certFile ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200 hover:border-indigo-300'}`}
                      >
                        <input type="file" ref={certInputRef} className="hidden" onChange={(e) => handleFileChange(e, 'certFile')} accept=".pdf,.jpg,.png" />
                        <svg className={`w-6 h-6 ${files.certFile ? 'text-emerald-500' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                        <span className="text-[10px] font-bold text-slate-600 text-center">{files.certFile ? files.certFile.name : 'Upload Design Certificate'}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-3 items-start">
                    <svg className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <p className="text-[11px] text-indigo-700 leading-relaxed">
                      All uploaded documents are encrypted and reviewed strictly for trade status verification by <strong>Mall Management</strong>.
                    </p>
                  </div>

                  <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
                    Submit Application for Approval
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-16 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-24 h-24 bg-amber-50 rounded-[2.5rem] flex items-center justify-center text-amber-500 mx-auto mb-8 border border-amber-100">
                  <svg className="w-12 h-12 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <h3 className="text-3xl font-bold text-slate-900 serif mb-4">Verification Pending</h3>
                <p className="text-slate-500 text-lg max-w-sm mx-auto leading-relaxed">
                  Excellent, {formData.name.split(' ')[0]}. Your studio documents are now in the verification queue. Our team will review your ID and Certification.
                </p>
                <div className="mt-10 p-4 border border-slate-100 rounded-2xl bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Estimated Verification Time: 24 Business Hours
                </div>
                <button onClick={() => setShowRegForm(false)} className="mt-8 text-indigo-600 font-bold underline">Back to Main Site</button>
              </div>
            )}
          </div>
        </div>
      )}

      <footer className="py-20 border-t border-slate-100 px-8 text-center bg-slate-50/50">
        <p className="text-slate-400 text-sm">© 2024 The Design Hub UAE. All professional applications subject to document verification & management approval.</p>
      </footer>
    </div>
  );
};

export default LandingPageView;
