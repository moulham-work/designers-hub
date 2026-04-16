
import React, { useState, useMemo } from 'react';
import { UserRole, User, Project } from '../types';

interface ProjectsViewProps {
  user: User;
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
}

const ProjectsView: React.FC<ProjectsViewProps> = ({ user, projects, setProjects }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSpecsModalOpen, setIsSpecsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selectedSpecsProject, setSelectedSpecsProject] = useState<Project | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Permissions Check
  const canManage = user.role === UserRole.DESIGNER || user.role === UserRole.ADMIN;

  const [formData, setFormData] = useState({
    name: '',
    clientName: '',
    status: 'Draft' as 'Draft' | 'Active' | 'Completed',
    totalEstimated: '',
    itemsCount: '0'
  });

  const filteredProjects = projects.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.clientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenModal = (project?: Project) => {
    if (!canManage) return;
    if (project) {
      setEditingProject(project);
      setFormData({
        name: project.name,
        clientName: project.clientName,
        status: project.status,
        totalEstimated: project.totalEstimated.toString(),
        itemsCount: (project.itemsCount || 0).toString()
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

  const handleDelete = (id: string) => {
    if (!canManage) return;
    if (window.confirm('Are you sure you want to remove this project? This action cannot be undone.')) {
      setProjects(prev => prev.filter(p => p.id !== id));
    }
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
    <div className="space-y-8 animate-in fade-in duration-500">
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 serif">My Projects</h1>
          <p className="text-slate-500 mt-2">Manage your design portfolio and client budgets.</p>
        </div>
        <div className="flex gap-4">
           <div className="relative">
             <input 
               type="text" 
               placeholder="Search projects..." 
               className="pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none w-64 bg-white shadow-sm"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
             <svg className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
           </div>
           {canManage && (
             <button 
               onClick={() => handleOpenModal()}
               className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center gap-2"
             >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
               Create Project
             </button>
           )}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div 
            key={project.id} 
            className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:shadow-xl hover:border-indigo-500 transition-all group flex flex-col justify-between relative min-h-[400px]"
          >
            <div onClick={() => handleOpenModal(project)} className="cursor-pointer">
              <div className="flex justify-between items-start mb-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg ${
                  project.status === 'Active' ? 'bg-indigo-600 shadow-indigo-100' : 
                  project.status === 'Completed' ? 'bg-emerald-600 shadow-emerald-100' : 
                  'bg-slate-400 shadow-slate-100'
                }`}>
                  {project.name[0]}
                </div>
                <div className="flex items-center gap-2">
                  {canManage && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                      className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                      title="Delete Project"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  )}
                  <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                    project.status === 'Active' ? 'bg-indigo-50 text-indigo-700' : 
                    project.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' :
                    'bg-slate-50 text-slate-500'
                  }`}>
                    {project.status}
                  </span>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-2">{project.name}</h3>
              <p className="text-sm text-slate-500 mb-6">Client: <span className="text-slate-900 font-semibold">{project.clientName}</span></p>
              
              {/* Project Items List Summary */}
              {project.items && project.items.length > 0 && (
                <div className="mb-6 space-y-3">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Added Mall Items</p>
                  <div className="space-y-2 max-h-32 overflow-y-auto pr-2 scrollbar-thin">
                    {project.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-2">
                           <img src={item.image} className="w-6 h-6 rounded-md object-cover" alt={item.name} />
                           <p className="text-[10px] font-bold text-slate-700 line-clamp-1">{item.name}</p>
                        </div>
                        {/* Fix: Access item.price property instead of rendering the whole object */}
                        <p className="text-[9px] font-black text-indigo-600">AED {item.price.toLocaleString()}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-auto">
               <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                  <span className="text-xs font-bold text-slate-600">{project.itemsCount} Items Added</span>
               </div>
               <div className="flex gap-2">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleOpenSpecs(project); }}
                    className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-bold hover:bg-indigo-600 hover:text-white transition-all"
                  >
                    View Specs
                  </button>
                  <p className="text-sm font-bold text-slate-900 self-center">AED {project.totalEstimated.toLocaleString()}</p>
               </div>
            </div>
          </div>
        ))}
      </div>

      {/* Project Creation/Editing Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 serif">{editingProject ? 'Edit Project' : 'New Project'}</h3>
                <p className="text-slate-500 text-sm mt-1">Define your design vision and budget.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="w-10 h-10 flex items-center justify-center bg-slate-50 text-slate-400 rounded-full hover:bg-slate-100 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Project Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Minimalist Urban Loft"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Client Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. John Wick"
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                    value={formData.clientName}
                    onChange={(e) => setFormData({...formData, clientName: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Estimated Budget (AED)</label>
                    <input 
                      type="number" 
                      placeholder="50000"
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
                      value={formData.totalEstimated}
                      onChange={(e) => setFormData({...formData, totalEstimated: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Status</label>
                    <select 
                      className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all appearance-none"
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

              <div className="flex gap-4 pt-4">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveProject}
                  className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
                >
                  {editingProject ? 'Save Changes' : 'Create Project'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full Specs Modal */}
      {isSpecsModalOpen && selectedSpecsProject && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 my-8">
             <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <div>
                   <h3 className="text-2xl font-bold text-slate-900 serif">Project Specification</h3>
                   <p className="text-sm text-slate-500">{selectedSpecsProject.name} • <span className="font-bold">{selectedSpecsProject.clientName}</span></p>
                </div>
                <button onClick={() => setIsSpecsModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white text-slate-400 rounded-full border border-slate-200">
                   <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
             </div>

             <div className="p-8 space-y-8">
                {/* Budget Comparison Card */}
                <div className="bg-slate-900 text-white rounded-[2rem] p-8 shadow-xl relative overflow-hidden">
                   <div className="grid grid-cols-2 md:grid-cols-3 gap-8 relative z-10">
                      <div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Estimated Budget</p>
                         <p className="text-xl font-bold">AED {selectedSpecsProject.totalEstimated.toLocaleString()}</p>
                      </div>
                      <div>
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Actual Spend</p>
                         <p className="text-xl font-bold text-emerald-400">AED {specsCalc.total.toLocaleString()}</p>
                      </div>
                      <div className="col-span-2 md:col-span-1">
                         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Budget Variance</p>
                         <p className={`text-xl font-bold ${specsCalc.variance >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {specsCalc.variance >= 0 ? `+AED ${specsCalc.variance.toLocaleString()}` : `-AED ${Math.abs(specsCalc.variance).toLocaleString()}`}
                         </p>
                      </div>
                   </div>
                   <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                </div>

                {/* Items List */}
                <div className="space-y-4">
                   <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest px-1">Selected Mall Items ({selectedSpecsProject.items?.length || 0})</h4>
                   <div className="space-y-3 max-h-80 overflow-y-auto pr-2 scrollbar-thin">
                      {selectedSpecsProject.items && selectedSpecsProject.items.length > 0 ? selectedSpecsProject.items.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all group">
                           <div className="flex items-center gap-4">
                              <img src={item.image} className="w-12 h-12 rounded-xl object-cover shadow-sm" alt={item.name} />
                              <div>
                                 <p className="text-sm font-bold text-slate-900">{item.name}</p>
                                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">{item.brandName}</p>
                              </div>
                           </div>
                           <p className="text-sm font-black text-indigo-600">AED {item.price.toLocaleString()}</p>
                        </div>
                      )) : (
                        <div className="py-12 text-center bg-slate-50 border-2 border-dashed border-slate-100 rounded-3xl">
                           <p className="text-slate-400 italic text-sm">No items added from the mall catalog yet.</p>
                        </div>
                      )}
                   </div>
                </div>

                <div className="pt-6 border-t border-slate-100 flex gap-4">
                   <button onClick={() => window.print()} className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                      Print Specs
                   </button>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProjectsView;
