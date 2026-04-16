import React, { useState } from 'react';
import { User, UserRole } from '../types';

interface ProfileViewProps {
  user: User;
  onUpdateUser: (updatedUser: User) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser }) => {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    company: user.company || '',
    avatar: user.avatar || 'https://picsum.photos/id/10/200/200',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Simulate API call
    setTimeout(() => {
      onUpdateUser({
        ...user,
        ...formData
      });
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 1500);
  };

  const getTierGradient = (tier: string) => {
    switch (tier) {
      case 'Bronze': return 'from-orange-800 via-orange-700 to-amber-900';
      case 'Silver': return 'from-slate-400 via-slate-300 to-slate-500';
      case 'Gold': return 'from-yellow-600 via-amber-500 to-yellow-500';
      case 'Platinum': return 'from-slate-900 via-indigo-950 to-black';
      default: return 'from-indigo-600 to-violet-700';
    }
  };

  const getTierTextColor = (tier: string) => {
    if (tier === 'Silver' || tier === 'Gold') return 'text-slate-900';
    return 'text-white';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 serif">Account Settings</h1>
          <p className="text-slate-500 mt-2">Manage your professional profile and portal preferences.</p>
        </div>
        {saveSuccess && (
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold animate-in fade-in zoom-in border border-emerald-100">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            Changes Saved Successfully
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          {/* Digital ID Card Section - Only for Designers */}
          {user.role === UserRole.DESIGNER && (
            <div className="space-y-4">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Member Digital Pass</p>
              <div className={`relative aspect-[1.586/1] w-full rounded-[2rem] p-6 shadow-2xl overflow-hidden transition-all duration-700 bg-gradient-to-br ${getTierGradient(user.tier)}`}>
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-xl"></div>
                
                <div className="relative h-full flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-white/20 backdrop-blur-md rounded-lg flex items-center justify-center border border-white/30">
                        <span className="text-white text-[10px] font-black">DH</span>
                      </div>
                      <span className="text-[10px] font-black text-white/90 uppercase tracking-tighter serif">Design Hub Hub</span>
                    </div>
                    <div className={`px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest backdrop-blur-md border ${user.tier === 'Gold' || user.tier === 'Silver' ? 'bg-white/40 border-black/10 text-slate-900' : 'bg-black/20 border-white/20 text-white'}`}>
                      {user.tier} Tier
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className={`text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1 ${getTierTextColor(user.tier)}`}>Designer</p>
                      <h3 className={`text-lg font-black truncate serif ${getTierTextColor(user.tier)}`}>{user.name}</h3>
                      <p className={`text-[9px] font-bold opacity-60 mt-4 font-mono ${getTierTextColor(user.tier)}`}>ID: {user.id}</p>
                    </div>
                    <div className="shrink-0 bg-white p-1.5 rounded-xl shadow-lg border border-black/5">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${user.id}&bgcolor=ffffff&color=000000`} 
                        className="w-16 h-16" 
                        alt="QR Code" 
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm text-center relative overflow-hidden group">
            <div className="absolute top-0 left-0 right-0 h-24 bg-indigo-600/5 group-hover:bg-indigo-600/10 transition-colors"></div>
            <div className="relative pt-4">
              <div className="w-32 h-32 mx-auto rounded-3xl overflow-hidden border-4 border-white shadow-xl relative group-hover:scale-105 transition-transform">
                <img src={formData.avatar} className="w-full h-full object-cover" alt="Profile Preview" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                   <span className="text-white text-[10px] font-bold uppercase tracking-widest">Update Photo</span>
                </div>
              </div>
              <div className="mt-6">
                <h3 className="text-xl font-bold text-slate-900">{formData.name || 'Your Name'}</h3>
                <p className="text-xs text-indigo-600 font-bold uppercase tracking-widest mt-1">{user.role.replace('_', ' ')}</p>
                <p className="text-sm text-slate-500 mt-3">{formData.company || 'Professional Company'}</p>
              </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-slate-50 space-y-4">
              <div className="flex justify-between items-center text-xs">
                 <span className="text-slate-400 font-medium">Account Type</span>
                 <span className="font-bold text-slate-700 bg-slate-50 px-3 py-1 rounded-full border border-slate-100">{user.tier} Partner</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                 <span className="text-slate-400 font-medium">Earned Points</span>
                 <span className="font-bold text-indigo-600">{user.points?.toLocaleString()} pts</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
            <h4 className="font-bold mb-4 flex items-center gap-2 serif">
               Security & Verification
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Your professional studio credentials and trade license (DED) are verified for trade-only pricing across the hub.
            </p>
            <button className="w-full py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-xs font-bold transition-all">
               Update Credentials
            </button>
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
             <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900 serif">Professional Details</h3>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Step 1 of 1</span>
             </div>
             <div className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Full Legal Name</label>
                      <input 
                        type="text" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Ahmed Al-Farsi"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Email Address</label>
                      <input 
                        type="email" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        placeholder="ahmed@design.com"
                      />
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Company / Studio</label>
                      <input 
                        type="text" 
                        required
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        value={formData.company}
                        onChange={(e) => setFormData({...formData, company: e.target.value})}
                        placeholder="Modern Spaces UAE"
                      />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Avatar Image URL</label>
                      <input 
                        type="text" 
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
                        value={formData.avatar}
                        onChange={(e) => setFormData({...formData, avatar: e.target.value})}
                        placeholder="https://..."
                      />
                   </div>
                </div>

                <div className="pt-8 border-t border-slate-100">
                   <div className="flex items-center justify-between">
                      <div className="max-w-sm">
                         <h4 className="text-sm font-bold text-slate-900 mb-1">Update Profile Visibility</h4>
                         <p className="text-xs text-slate-400 leading-relaxed">Changes to your professional details will be visible to mall partners you interact with.</p>
                      </div>
                      <button 
                        type="submit" 
                        disabled={isSaving}
                        className={`px-10 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-3 ${isSaving ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        {isSaving ? (
                          <>
                            <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Saving Changes...
                          </>
                        ) : 'Save Updates'}
                      </button>
                   </div>
                </div>
             </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;