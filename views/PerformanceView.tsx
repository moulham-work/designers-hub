
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { MOCK_USERS, MOCK_PROJECTS, MOCK_INVOICES } from '../constants';
import { UserRole } from '../types';

const PerformanceView: React.FC = () => {
  // 1. Data Processing for Top Designers
  const designersData = useMemo(() => {
    const designers = MOCK_USERS.filter(u => u.role === UserRole.DESIGNER);
    return designers.map(d => {
      const designerInvoices = MOCK_INVOICES.filter(inv => inv.designerId === d.id);
      const totalSales = designerInvoices.reduce((sum, inv) => sum + inv.amount, 0);
      return {
        name: d.name,
        company: d.company,
        tier: d.tier,
        sales: totalSales,
        avatar: d.avatar
      };
    }).sort((a, b) => b.sales - a.sales);
  }, []);

  // 2. Data Processing for Projects Status
  const projectStats = useMemo(() => {
    const active = MOCK_PROJECTS.filter(p => p.status === 'Active').length;
    const draft = MOCK_PROJECTS.filter(p => p.status === 'Draft').length;
    const completed = MOCK_PROJECTS.filter(p => p.status === 'Completed').length;
    return [
      { name: 'Active', value: active, color: '#6366f1' },
      { name: 'Draft', value: draft, color: '#94a3b8' },
      { name: 'Completed', value: completed, color: '#10b981' }
    ];
  }, []);

  // 3. Overall Stats
  const totalDesignerSales = useMemo(() => MOCK_INVOICES.reduce((sum, inv) => sum + inv.amount, 0), []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 serif">Designers Performance</h1>
          <p className="text-slate-500 mt-2">Analytical overview of designer activities, projects, and pipeline value.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Designer Sales</p>
          <h3 className="text-2xl font-bold text-slate-900">AED {totalDesignerSales.toLocaleString()}</h3>
          <p className="text-[10px] text-emerald-600 font-bold mt-2 uppercase tracking-widest">Global Hub Activity</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Active Projects</p>
          <h3 className="text-2xl font-bold text-indigo-600">{MOCK_PROJECTS.length}</h3>
          <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-widest">Currently Managed</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Registered Partners</p>
          <h3 className="text-2xl font-bold text-slate-900">{designersData.length}</h3>
          <p className="text-[10px] text-indigo-600 font-bold mt-2 uppercase tracking-widest">Active Studios</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Designers Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm h-[450px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900 serif">Top Studios by Sales</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">All Time Activity</span>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={designersData.slice(0, 5)} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 'bold' }} 
                  width={120}
                />
                <Tooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [`AED ${value.toLocaleString()}`, 'Total Sales']}
                />
                <Bar dataKey="sales" radius={[0, 12, 12, 0]} barSize={32}>
                  {designersData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#6366f1' : '#cbd5e1'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Status Pie Chart */}
        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm h-[450px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-slate-900 serif">Pipeline Distribution</h3>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Project Status</span>
          </div>
          <div className="flex-1 flex flex-col md:flex-row items-center justify-center">
            <div className="w-full h-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectStats}
                    innerRadius={80}
                    outerRadius={120}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {projectStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-col gap-4 w-full md:w-auto md:pr-10">
              {projectStats.map((stat) => (
                <div key={stat.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stat.color }}></div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-900">{stat.name}</span>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest">{stat.value} Projects</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Global Project Pipeline Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30">
          <h2 className="text-xl font-bold text-slate-900 serif">Global Project Pipeline</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Real-time status tracking</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4">Designer / Studio</th>
                <th className="px-8 py-4">Project Name</th>
                <th className="px-8 py-4">Client</th>
                <th className="px-8 py-4">Budget Value</th>
                <th className="px-8 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MOCK_PROJECTS.map((project) => (
                <tr key={project.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-indigo-600 text-xs shadow-sm">
                        {project.name[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{MOCK_USERS.find(u => u.role === UserRole.DESIGNER)?.name || 'Ahmed Al-Farsi'}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Verified Partner</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm font-bold text-slate-700">{project.name}</td>
                  <td className="px-8 py-6 text-sm text-slate-500">{project.clientName}</td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-black text-slate-900">AED {project.totalEstimated.toLocaleString()}</p>
                    <p className="text-[9px] text-slate-400 uppercase font-bold tracking-widest">{project.itemsCount} Catalog Items</p>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                      project.status === 'Active' ? 'bg-indigo-100 text-indigo-700' : 
                      project.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {project.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PerformanceView;
