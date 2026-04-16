
import React, { useState, useMemo } from 'react';
import { MOCK_USERS, MOCK_BRANDS, MOCK_PENDING_APPS, MOCK_INVOICES } from '../constants';
import { User, UserRole, Brand, CommissionRule, Invoice } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

const MOCK_RULES: CommissionRule[] = [
  { id: 'r1', type: 'Tier', target: 'Platinum', percentage: 15, formula: "amount * 0.15", description: '15% base for top tier', isActive: true },
  { id: 'r2', type: 'Tier', target: 'Gold', percentage: 10, formula: "amount * 0.10", description: '10% base for gold partners', isActive: true },
  { id: 'r3', type: 'Custom', target: 'Hybrid Bonus', percentage: 0, formula: "(amount > 50000) ? (amount * 0.12 + 1000) : (amount * 0.08)", description: 'Volume-based logic: 12% + 1k if > 50k, else 8%', isActive: true },
];

const brandPerformanceData = [
  { name: 'LuxWood', sales: 45000, commission: 4500 },
  { name: 'Silk&Stone', sales: 32000, commission: 3200 },
  { name: 'NordicGlow', sales: 28000, commission: 2800 },
];

const AdminPortalView: React.FC<{ subTab: string }> = ({ subTab }) => {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [brands, setBrands] = useState<Brand[]>(MOCK_BRANDS);
  const [pendingApps, setPendingApps] = useState(MOCK_PENDING_APPS);
  const [rules, setRules] = useState<CommissionRule[]>(MOCK_RULES);
  const [activeMallTab, setActiveMallTab] = useState<'directory' | 'commissions'>('directory');
  const [editingRule, setEditingRule] = useState<CommissionRule | null>(null);
  
  // Brand Management State
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [brandFormData, setBrandFormData] = useState({
    name: '',
    category: 'Furniture',
    floor: 'Ground Floor',
    description: '',
    logo: 'https://picsum.photos/seed/logo/200/200',
    coverImage: 'https://picsum.photos/seed/brand/800/400'
  });

  const stats = useMemo(() => {
    const totalSales = MOCK_INVOICES.reduce((acc, inv) => acc + inv.amount, 0);
    const totalCommissions = MOCK_INVOICES.reduce((acc, inv) => acc + inv.commissionAmount, 0);
    return {
      totalSales,
      totalCommissions,
      activeDesigners: users.filter(u => u.role === UserRole.DESIGNER).length,
      pendingCount: pendingApps.length
    };
  }, [users, pendingApps]);

  const toggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r));
  };

  const approveApp = (id: string) => {
    const app = pendingApps.find(a => a.id === id);
    if (app) {
      const newUser: User = {
        id: `u-${Math.random()}`,
        name: app.name,
        email: app.email,
        role: UserRole.DESIGNER,
        company: app.company,
        tier: 'Bronze',
        points: 0,
        avatar: `https://i.pravatar.cc/150?u=${app.email}`
      };
      setUsers([...users, newUser]);
      setPendingApps(pendingApps.filter(a => a.id !== id));
    }
  };

  const handleOpenBrandModal = (brand?: Brand) => {
    if (brand) {
      setEditingBrand(brand);
      setBrandFormData({
        name: brand.name,
        category: brand.category,
        floor: brand.floor,
        description: brand.description,
        logo: brand.logo,
        coverImage: `https://picsum.photos/seed/${brand.id}/800/400`
      });
    } else {
      setEditingBrand(null);
      setBrandFormData({
        name: '',
        category: 'Furniture',
        floor: 'Ground Floor',
        description: '',
        logo: 'https://picsum.photos/seed/logo/200/200',
        coverImage: 'https://picsum.photos/seed/brand/800/400'
      });
    }
    setIsBrandModalOpen(true);
  };

  const handleSaveBrand = () => {
    if (editingBrand) {
      setBrands(brands.map(b => b.id === editingBrand.id ? { ...b, ...brandFormData } : b));
    } else {
      const newBrand: Brand = {
        id: `b-${Math.random().toString(36).substr(2, 9)}`,
        ...brandFormData
      };
      setBrands([...brands, newBrand]);
    }
    setIsBrandModalOpen(false);
  };

  const handleDeleteBrand = (id: string) => {
    if (window.confirm('Are you sure you want to remove this brand? This will affect historical invoices.')) {
      setBrands(brands.filter(b => b.id !== id));
    }
  };

  const safeEval = (formula: string, amount: number) => {
    try {
      const fn = new Function('amount', `return ${formula}`);
      return fn(amount);
    } catch (e) {
      return 0;
    }
  };

  const DashboardSubView = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Mall Revenue</p>
          <h3 className="text-2xl font-bold text-slate-900">AED {stats.totalSales.toLocaleString()}</h3>
        </div>
        <div className="bg-indigo-600 p-6 rounded-[2rem] text-white shadow-xl shadow-indigo-100">
          <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1">Due Commissions</p>
          <h3 className="text-2xl font-bold">AED {stats.totalCommissions.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Designers</p>
          <h3 className="text-2xl font-bold text-slate-900">{stats.activeDesigners}</h3>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest mb-1">Pending Apps</p>
          <h3 className="text-2xl font-bold text-amber-600">{stats.pendingCount}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 serif">Brand Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="sales" radius={[10, 10, 0, 0]}>
                  {brandPerformanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#6366f1' : '#cbd5e1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 mb-6 serif">Recent Global Activity</h3>
          <div className="space-y-4">
            {MOCK_INVOICES.slice(0, 4).map((inv, idx) => (
              <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-xl border border-slate-100 flex items-center justify-center font-bold text-indigo-600">
                    {inv.brandName[0]}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{inv.designerName}</p>
                    <p className="text-[10px] text-slate-400">Purchased from {inv.brandName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-900">AED {inv.amount.toLocaleString()}</p>
                  <p className="text-[9px] font-bold text-emerald-600">+{inv.commissionAmount} Comm.</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const UserManagementSubView = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      {pendingApps.length > 0 && (
        <section>
          <h3 className="text-lg font-bold text-slate-900 mb-6 serif flex items-center gap-2">
            Verification Queue
            <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full">{pendingApps.length}</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pendingApps.map(app => (
              <div key={app.id} className="bg-white p-6 rounded-[2rem] border-2 border-amber-100 shadow-sm flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-slate-900">{app.name}</h4>
                  <p className="text-xs text-slate-500">{app.company} • {app.license}</p>
                  <div className="mt-4 flex gap-2">
                    <button className="text-[10px] font-bold text-indigo-600 hover:underline">View License</button>
                    <button className="text-[10px] font-bold text-indigo-600 hover:underline">View Cert</button>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button onClick={() => approveApp(app.id)} className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-[10px] font-bold shadow-lg shadow-emerald-50">Approve</button>
                  <button className="px-4 py-2 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-bold hover:bg-red-50 hover:text-red-600 transition-colors">Reject</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 serif">Registered Partners</h3>
          <div className="flex gap-2">
             <input type="text" placeholder="Search users..." className="text-xs border rounded-xl px-4 py-2" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4">User</th>
                <th className="px-8 py-4">Role</th>
                <th className="px-8 py-4">Company</th>
                <th className="px-8 py-4">Tier / Brand</th>
                <th className="px-8 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                       <img src={u.avatar} className="w-8 h-8 rounded-full bg-slate-100" />
                       <div>
                         <p className="text-sm font-bold text-slate-900">{u.name}</p>
                         <p className="text-[10px] text-slate-400">{u.email}</p>
                       </div>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase ${
                      u.role === UserRole.DESIGNER ? 'bg-indigo-100 text-indigo-700' : 
                      u.role === UserRole.BRAND_OWNER ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {u.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-sm text-slate-600">{u.company}</td>
                  <td className="px-8 py-4 text-sm text-slate-600">
                    {u.role === UserRole.DESIGNER ? (
                      <span className="font-bold text-indigo-600">{u.tier}</span>
                    ) : (
                      <span className="text-slate-400 italic">Brand Owner</span>
                    )}
                  </td>
                  <td className="px-8 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-indigo-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );

  const CommissionEngine = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
             <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200">
                <h3 className="text-xl font-bold text-slate-900 serif">Dynamic Calculation Rules</h3>
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-100">+ New Expression</button>
             </div>
             
             <div className="space-y-4">
                {rules.map(rule => (
                  <div key={rule.id} className={`p-6 bg-white rounded-3xl border transition-all ${rule.isActive ? 'border-slate-200 shadow-sm' : 'border-slate-100 opacity-60'}`}>
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex gap-4">
                           <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-slate-100">
                             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
                           </div>
                           <div>
                              <p className="font-bold text-slate-900">{rule.target}</p>
                              <code className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded mt-1 inline-block font-mono">{rule.formula}</code>
                           </div>
                        </div>
                        <div className="flex items-center gap-3">
                           <button onClick={() => setEditingRule(rule)} className="p-2 text-slate-400 hover:text-indigo-600"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                           <button onClick={() => toggleRule(rule.id)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${rule.isActive ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${rule.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                           </button>
                        </div>
                     </div>
                     <p className="text-xs text-slate-500">{rule.description}</p>
                  </div>
                ))}
             </div>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-xl">
               <h3 className="text-lg font-bold serif mb-6">Expression Simulator</h3>
               <div className="space-y-4">
                  <div>
                     <label className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Test Amount (AED)</label>
                     <input type="number" defaultValue="60000" id="sim-amount" className="w-full bg-white/10 border border-white/20 rounded-xl p-3 text-white focus:outline-none" />
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-3">
                     {rules.filter(r => r.isActive).map(r => (
                        <div key={r.id} className="flex justify-between text-xs">
                           <span className="text-slate-400">{r.target}</span>
                           <span className="font-mono text-emerald-400">{safeEval(r.formula, 60000).toLocaleString()} AED</span>
                        </div>
                     ))}
                  </div>
               </div>
            </div>
          </div>
       </div>
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <header className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 serif">Admin Control Panel</h1>
          <p className="text-slate-500 text-sm">Overseeing mall operations, users and financials.</p>
        </div>
      </header>
      
      {subTab === 'admin-dashboard' && <DashboardSubView />}

      {subTab === 'admin-users' && <UserManagementSubView />}

      {subTab === 'admin-brands' && (
        <div className="space-y-6">
           <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit mb-8">
              <button onClick={() => setActiveMallTab('directory')} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeMallTab === 'directory' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>Mall Brands</button>
              <button onClick={() => setActiveMallTab('commissions')} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${activeMallTab === 'commissions' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}`}>Commission Engine</button>
           </div>
           
           {activeMallTab === 'directory' ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
                {brands.map(brand => (
                  <div key={brand.id} className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm group overflow-hidden flex flex-col">
                    <div className="h-32 bg-slate-100 relative overflow-hidden">
                       <img src={`https://picsum.photos/seed/${brand.id}/600/300`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="" />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                    </div>
                    <div className="p-6 pt-0 -mt-6 relative z-10 flex-1 flex flex-col">
                       <div className="bg-white p-2 rounded-2xl shadow-lg w-16 h-16 mb-4 flex items-center justify-center border border-slate-100">
                         <img src={brand.logo} className="w-full h-full object-contain rounded-xl" />
                       </div>
                       <div className="mb-2">
                         <h4 className="font-bold text-slate-900 text-lg">{brand.name}</h4>
                         <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-widest">{brand.floor} • {brand.category}</span>
                       </div>
                       <p className="text-xs text-slate-500 line-clamp-2 mb-6 flex-1">{brand.description}</p>
                       <div className="flex gap-2 border-t border-slate-50 pt-4 mt-auto">
                          <button onClick={() => handleOpenBrandModal(brand)} className="flex-1 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-bold hover:bg-indigo-50 hover:text-indigo-600 transition-all">Edit Details</button>
                          <button onClick={() => handleDeleteBrand(brand.id)} className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:text-red-600 hover:bg-red-50 transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                       </div>
                    </div>
                  </div>
                ))}
                <button 
                  onClick={() => handleOpenBrandModal()}
                  className="bg-white border-2 border-dashed border-slate-200 rounded-[2.5rem] p-8 flex flex-col items-center justify-center gap-4 text-slate-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/10 transition-all min-h-[320px]"
                >
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 shadow-sm">
                    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  </div>
                  <div className="text-center">
                    <span className="text-sm font-bold block mb-1">Add New Partner</span>
                    <span className="text-[10px] opacity-70">Register a brand to the mall system</span>
                  </div>
                </button>
             </div>
           ) : <CommissionEngine />}
        </div>
      )}

      {/* Brand Management Modal */}
      {isBrandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
           <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200 my-8">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                 <div>
                    <h3 className="text-2xl font-bold text-slate-900 serif">{editingBrand ? 'Edit Partner Details' : 'Register New Brand'}</h3>
                    <p className="text-xs text-slate-500 mt-1">Fill in all details to list the brand in the hub directory.</p>
                 </div>
                 <button onClick={() => setIsBrandModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white text-slate-400 rounded-full border border-slate-100 shadow-sm">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              
              <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-4">
                    <div>
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">Brand Identity</label>
                       <input 
                          type="text" 
                          placeholder="Brand Name (e.g. Nordic Glow)" 
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                          value={brandFormData.name} 
                          onChange={e => setBrandFormData({...brandFormData, name: e.target.value})} 
                       />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">Category</label>
                          <select 
                             className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none"
                             value={brandFormData.category}
                             onChange={e => setBrandFormData({...brandFormData, category: e.target.value})}
                          >
                             <option value="Furniture">Furniture</option>
                             <option value="Lighting">Lighting</option>
                             <option value="Textiles">Textiles</option>
                             <option value="Decor">Decor</option>
                          </select>
                       </div>
                       <div>
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">Location</label>
                          <select 
                             className="w-full px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none"
                             value={brandFormData.floor}
                             onChange={e => setBrandFormData({...brandFormData, floor: e.target.value})}
                          >
                             <option value="Ground Floor">Ground Floor</option>
                             <option value="1st Floor">1st Floor</option>
                             <option value="2nd Floor">2nd Floor</option>
                             <option value="Penthouse Level">Penthouse</option>
                          </select>
                       </div>
                    </div>

                    <div>
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">Description</label>
                       <textarea 
                          placeholder="Tell the designers what this brand specializes in..." 
                          className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm h-32 resize-none focus:ring-2 focus:ring-indigo-500 outline-none" 
                          value={brandFormData.description} 
                          onChange={e => setBrandFormData({...brandFormData, description: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="space-y-4">
                    <div>
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2 px-1">Asset Links</label>
                       <div className="space-y-3">
                          <div className="relative">
                             <input 
                                type="text" 
                                placeholder="Logo URL" 
                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none" 
                                value={brandFormData.logo} 
                                onChange={e => setBrandFormData({...brandFormData, logo: e.target.value})}
                             />
                             <div className="absolute right-3 top-3 w-8 h-8 rounded-lg overflow-hidden border shadow-sm">
                                <img src={brandFormData.logo} className="w-full h-full object-contain bg-white" alt="Preview" />
                             </div>
                          </div>
                          <div className="relative">
                             <input 
                                type="text" 
                                placeholder="Cover Image URL" 
                                className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs outline-none" 
                                value={brandFormData.coverImage} 
                                onChange={e => setBrandFormData({...brandFormData, coverImage: e.target.value})}
                             />
                          </div>
                       </div>
                    </div>

                    <div className="p-6 bg-slate-900 rounded-3xl text-white">
                       <h4 className="text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                          <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
                          Management Preview
                       </h4>
                       <div className="flex items-center gap-4 mb-4">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center p-1">
                             <img src={brandFormData.logo} className="w-full h-full object-contain" />
                          </div>
                          <div>
                             <p className="font-bold text-sm leading-tight">{brandFormData.name || 'Brand Name'}</p>
                             <p className="text-[10px] text-slate-400 uppercase tracking-tighter">{brandFormData.floor || 'Unset'}</p>
                          </div>
                       </div>
                       <p className="text-[10px] text-slate-400 italic">"This brand will appear in the designer dashboard once approved."</p>
                    </div>

                    <div className="flex gap-4 pt-4">
                       <button onClick={() => setIsBrandModalOpen(false)} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
                       <button onClick={handleSaveBrand} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
                          {editingBrand ? 'Update Partner' : 'Finalize Registration'}
                       </button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Legacy Rule Edit Modal - Kept for full control functionality */}
      {editingRule && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[2.5rem] w-full max-w-md p-8 shadow-2xl">
               <h3 className="text-xl font-bold mb-6 serif">Edit Calculation Expression</h3>
               <div className="space-y-4">
                  <div>
                     <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target Name</label>
                     <input className="w-full p-4 bg-slate-50 border rounded-2xl" value={editingRule.target} readOnly />
                  </div>
                  <div>
                     <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Mathematical Formula</label>
                     <textarea 
                        className="w-full p-4 bg-slate-50 border rounded-2xl font-mono text-sm h-32" 
                        value={editingRule.formula} 
                        onChange={(e) => setEditingRule({...editingRule, formula: e.target.value})}
                     />
                  </div>
                  <div className="flex gap-4 mt-6">
                     <button onClick={() => setEditingRule(null)} className="flex-1 py-4 font-bold text-slate-500">Cancel</button>
                     <button 
                        onClick={() => {
                           setRules(rules.map(r => r.id === editingRule.id ? editingRule : r));
                           setEditingRule(null);
                        }} 
                        className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100"
                     >
                        Update Rule
                     </button>
                  </div>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default AdminPortalView;
