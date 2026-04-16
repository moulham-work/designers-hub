
import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_INVOICES, CURRENT_USER } from '../constants';
import { Project } from '../types';

const chartData = [
  { name: 'Jul', spending: 4500 },
  { name: 'Aug', spending: 3200 },
  { name: 'Sep', spending: 8900 },
  { name: 'Oct', spending: 6100 },
  { name: 'Nov', spending: 12500 },
  { name: 'Dec', spending: 9800 },
];

interface DashboardViewProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
}

const DashboardView: React.FC<DashboardViewProps> = ({ projects, setProjects }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selectedSpecsProject, setSelectedSpecsProject] = useState<Project | null>(null);

  const totalEarnings = MOCK_INVOICES
    .filter(inv => inv.designerId === CURRENT_USER.id)
    .reduce((acc, inv) => acc + inv.commissionAmount, 0);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    clientName: '',
    status: 'Draft' as 'Draft' | 'Active' | 'Completed',
    totalEstimated: '',
    itemsCount: '0'
  });

  const nextTierPoints = 10000;
  const progress = (CURRENT_USER.points! / nextTierPoints) * 100;

  const handleOpenModal = (project?: Project) => {
    if (project) {
      setEditingProject(project);
      setFormData({
        name: project.name,
        clientName: project.clientName,
        status: project.status,
        totalEstimated: project.totalEstimated.toString(),
        itemsCount: project.itemsCount.toString()
      });
    } else {
      setEditingProject(null);
      setFormData({
        name: '',
        clientName: '',
        status: 'Draft',
        totalEstimated: '',
        itemsCount: '0'
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenSpecs = (project: Project) => {
    setSelectedSpecsProject(project);
    setIsSpecsModalOpen(true);
  };

  const handleSaveProject = () => {
    if (!formData.name || !formData.clientName) return;

    if (editingProject) {
      setProjects(prev => prev.map(p => 
        p.id === editingProject.id 
          ? { 
              ...p, 
              name: formData.name, 
              clientName: formData.clientName, 
              status: formData.status, 
              totalEstimated: parseFloat(formData.totalEstimated) || 0,
              itemsCount: parseInt(formData.itemsCount) || 0
            } 
          : p
      ));
    } else {
      const newProject: Project = {
        id: `prj-${Math.random().toString(36).substr(2, 9)}`,
        name: formData.name,
        clientName: formData.clientName,
        status: formData.status,
        totalEstimated: parseFloat(formData.totalEstimated) || 0,
        itemsCount: parseInt(formData.itemsCount) || 0,
        items: []
      };
      setProjects(prev => [newProject, ...prev]);
    }
    setIsModalOpen(false);
  };

  const specsCalc = useMemo(() => {
    if (!selectedSpecsProject) return { total: 0, variance: 0, percent: 0 };
    const total = (selectedSpecsProject.items || []).reduce((acc, item) => acc + item.price, 0);
    const budget = selectedSpecsProject.totalEstimated;
    const variance = budget - total;
    const percent = budget > 0 ? (total / budget) * 100 : 0;
    return { total, variance, percent };
  }, [selectedSpecsProject]);

  return (
    <div className="space-y-6 lg:space-y-8 pb-12">
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 serif">Ahlan, {CURRENT_USER.name}</h1>
          <p className="text-sm text-slate-500 mt-1 lg:mt-2">You have <span className="text-indigo-600 font-bold">{projects.length} projects</span> in your pipeline.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="w-full md:w-auto px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all transform hover:-translate-y-1"
        >
          + Start New Project
        </button>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        {/* Tier Progress Card */}
        <div className="bg-white p-6 lg:p-8 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 bg-amber-100 text-amber-700 text-[9px] lg:text-[10px] font-bold rounded-full uppercase tracking-widest">{CURRENT_USER.tier} Tier</span>
              <h2 className="text-lg lg:text-xl font-bold text-slate-900">Road to Platinum</h2>
            </div>
            <p className="text-xs lg:text-sm text-slate-500 mb-6">Earn {nextTierPoints - CURRENT_USER.points!} more points for better rates.</p>
            <div className="relative w-full h-3 lg:h-4 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="absolute top-0 left-0 h-full bg-gradient-r from-amber-400 to-amber-600 transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="flex justify-between mt-2 text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              <span>{CURRENT_USER.points?.toLocaleString()} pts</span>
              <span>{nextTierPoints.toLocaleString()} pts</span>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-48 lg:w-64 h-48 lg:h-64 bg-amber-50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 opacity-50"></div>
        </div>

        {/* Total Earnings Card */}
        <div className="bg-white p-6 lg:p-8 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden group hover:border-emerald-500 transition-all cursor-pointer">
           <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Commission Earnings</p>
                <h2 className="text-2xl lg:text-3xl font-bold text-emerald-600">AED {totalEarnings.toLocaleString()}</h2>
                <p className="text-[11px] lg:text-xs text-slate-500 mt-2">Available for withdrawal</p>
              </div>
              <div className="w-12 lg:w-16 h-12 lg:h-16 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                 <svg className="w-6 lg:w-8 h-6 lg:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
           </div>
           <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Active Projects List */}
        <div className="bg-white p-6 lg:p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6 lg:mb-8">
            <h3 className="text-lg lg:text-xl font-bold text-slate-900">Active Projects</h3>
            <button className="text-[10px] lg:text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest">Manage All</button>
          </div>
          <div className="space-y-4">
            {projects.map((project) => (
              <div 
                key={project.id} 
                className="p-4 lg:p-5 rounded-2xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group cursor-pointer"
              >
                <div onClick={() => handleOpenModal(project)} className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-slate-900 group-hover:text-indigo-700 transition-colors text-sm lg:text-base">{project.name}</h4>
                    </div>
                    <p className="text-[11px] lg:text-xs text-slate-500 mt-1">Client: {project.clientName}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-md text-[8px] lg:text-[9px] font-bold uppercase ${
                    project.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 
                    project.status === 'Completed' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-500'
                  }`}>
                    {project.status}
                  </span>
                </div>

                {project.items && project.items.length > 0 && (
                  <div className="mb-4 space-y-2">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Mall Items</p>
                    <div className="flex flex-wrap gap-2">
                      {project.items.slice(0, 2).map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg">
                           <img src={item.image} className="w-3 h-3 lg:w-4 lg:h-4 rounded object-cover" />
                           <span className="text-[9px] lg:text-[10px] font-medium text-slate-700 line-clamp-1 max-w-[60px] lg:max-w-[80px]">{item.name}</span>
                        </div>
                      ))}
                      {project.items.length > 2 && (
                        <span className="text-[9px] lg:text-[10px] font-bold text-indigo-500 self-center">+{project.items.length - 2}</span>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                   <div className="flex items-center gap-2 text-slate-600">
                      <svg className="w-3 h-3 lg:w-4 lg:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                      <span className="text-[10px] lg:text-xs font-bold">{project.itemsCount} Items</span>
                   </div>
                   <div className="flex gap-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleOpenSpecs(project); }}
                        className="px-2 lg:px-3 py-1 lg:py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[8px] lg:text-[10px] font-bold hover:bg-indigo-600 hover:text-white transition-all"
                      >
                        Specs
                      </button>
                      <p className="text-xs lg:text-sm font-bold text-slate-900 self-center">AED {project.totalEstimated.toLocaleString()}</p>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Spending Trend */}
        <div className="bg-white p-6 lg:p-8 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col min-h-[350px]">
          <div className="flex items-center justify-between mb-6 lg:mb-8">
            <h3 className="text-lg lg:text-xl font-bold text-slate-900">Spending Trends</h3>
            <div className="flex items-center gap-2">
               <span className="w-2 lg:w-3 h-2 lg:h-3 bg-indigo-600 rounded-full"></span>
               <span className="text-[9px] lg:text-[10px] font-bold text-slate-500 uppercase tracking-widest">2024 (AED)</span>
            </div>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} dx={-5} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', padding: '8px' }}
                  formatter={(value) => [`AED ${value}`, 'Spending']}
                />
                <Area type="monotone" dataKey="spending" stroke="#6366f1" fillOpacity={1} fill="url(#colorSpend)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Project Creation/Editing Modal - Fixed for Mobile */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-t-[2.5rem] sm:rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in slide-in-from-bottom sm:zoom-in duration-300">
            <div className="p-6 lg:p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-xl lg:text-2xl font-bold text-slate-900 serif">{editingProject ? 'Edit Project' : 'New Project'}</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-9 lg:w-10 h-9 lg:h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-full hover:bg-slate-100 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-6 lg:p-8 space-y-5 lg:space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 lg:mb-2">Project Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Minimalist Urban Loft"
                    className="w-full px-4 lg:px-5 py-3 lg:py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 lg:mb-2">Client Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. John Wick"
                    className="w-full px-4 lg:px-5 py-3 lg:py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    value={formData.clientName}
                    onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 lg:mb-2">Budget (AED)</label>
                    <input 
                      type="number" 
                      placeholder="50000"
                      className="w-full px-4 lg:px-5 py-3 lg:py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                      value={formData.totalEstimated}
                      onChange={(e) => setFormData({...formData, totalEstimated: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 lg:mb-2">Status</label>
                    <select 
                      className="w-full px-4 lg:px-5 py-3 lg:py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all appearance-none"
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                    >
                      <option value="Draft">Draft</option>
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-2 lg:pt-4">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 lg:py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveProject}
                  className="flex-1 py-3 lg:py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all text-sm"
                >
                  {editingProject ? 'Save' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Specs Modal - Fixed for Mobile */}
      {isSpecsModalOpen && selectedSpecsProject && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-2 lg:p-4 overflow-y-auto">
          <div className="bg-white rounded-[2rem] lg:rounded-[3rem] w-full max-w-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 my-4">
             <div className="p-6 lg:p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div>
                   <h3 className="text-xl lg:text-2xl font-bold text-slate-900 serif">Project Specification</h3>
                   <p className="text-xs lg:text-sm text-slate-500">{selectedSpecsProject.name}</p>
                </div>
                <button onClick={() => setIsSpecsModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white text-slate-400 rounded-full border border-slate-200">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
             </div>

             <div className="p-6 lg:p-8 space-y-6 lg:space-y-8">
                <div className="bg-slate-900 text-white rounded-[1.5rem] lg:rounded-[2rem] p-6 lg:p-8 shadow-xl relative overflow-hidden">
                   <div className="grid grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 relative z-10">
                      <div>
                         <p className="text-[8px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Estimate</p>
                         <p className="text-base lg:text-xl font-bold">AED {selectedSpecsProject.totalEstimated.toLocaleString()}</p>
                      </div>
                      <div>
                         <p className="text-[8px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Actual</p>
                         <p className="text-base lg:text-xl font-bold text-emerald-400">AED {specsCalc.total.toLocaleString()}</p>
                      </div>
                      <div className="col-span-2 lg:col-span-1">
                         <p className="text-[8px] lg:text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Variance</p>
                         <p className={`text-base lg:text-xl font-bold ${specsCalc.variance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {specsCalc.variance >= 0 ? `+AED ${specsCalc.variance.toLocaleString()}` : `-AED ${Math.abs(specsCalc.variance).toLocaleString()}`}
                         </p>
                      </div>
                   </div>
                   
                   <div className="mt-6 lg:mt-8 space-y-2 relative z-10">
                      <div className="flex justify-between items-center text-[8px] lg:text-[10px] font-bold uppercase tracking-widest text-slate-400">
                         <span>Utilization</span>
                         <span className={specsCalc.percent > 100 ? 'text-red-400' : 'text-emerald-400'}>{specsCalc.percent.toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 lg:h-2 bg-white/10 rounded-full overflow-hidden">
                         <div 
                           className={`h-full transition-all duration-1000 ${specsCalc.percent > 100 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                           style={{ width: `${Math.min(specsCalc.percent, 100)}%` }}
                         />
                      </div>
                   </div>
                </div>

                <div className="space-y-4">
                   <h4 className="text-[10px] lg:text-xs font-bold text-slate-900 uppercase tracking-widest px-1">Mall Items ({selectedSpecsProject.items?.length || 0})</h4>
                   <div className="space-y-3 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
                      {selectedSpecsProject.items && selectedSpecsProject.items.length > 0 ? selectedSpecsProject.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 lg:p-4 bg-slate-50 rounded-xl lg:rounded-2xl border border-slate-100">
                           <div className="flex items-center gap-3 lg:gap-4 min-w-0">
                              <img src={item.image} className="w-10 lg:w-12 h-10 lg:h-12 rounded-lg lg:rounded-xl object-cover shadow-sm" />
                              <div className="min-w-0">
                                 <p className="text-xs lg:text-sm font-bold text-slate-900 truncate">{item.name}</p>
                                 <p className="text-[8px] lg:text-[10px] text-slate-500 uppercase font-bold tracking-widest truncate">{item.brandName}</p>
                              </div>
                           </div>
                           <p className="text-xs lg:text-sm font-black text-indigo-600 ml-2">AED {item.price.toLocaleString()}</p>
                        </div>
                      )) : (
                        <div className="py-12 text-center bg-slate-50 border-2 border-dashed border-slate-100 rounded-3xl">
                           <p className="text-slate-400 italic text-sm">No items added yet.</p>
                        </div>
                      )}
                   </div>
                </div>

                <div className="pt-4 lg:pt-6 border-t border-slate-100 flex gap-4">
                   <button className="flex-1 py-3 lg:py-4 bg-indigo-600 text-white rounded-xl lg:rounded-2xl font-bold text-sm hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all">
                      Export Presentation
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
