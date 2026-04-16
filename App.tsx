
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import DashboardView from './views/DashboardView';
import ProjectsView from './views/ProjectsView';
import InvoicesView from './views/InvoicesView';
import BrandsView from './views/BrandsView';
import RewardsView from './views/RewardsView';
import AIConsultantView from './views/AIConsultantView';
import TenantPortalView from './views/TenantPortalView';
import AdminPortalView from './views/AdminPortalView';
import LandingPageView from './views/LandingPageView';
import EarningsView from './views/EarningsView';
import HowItWorksView from './views/HowItWorksView';
import ProfileView from './views/ProfileView';
import CatalogExplorerView from './views/CatalogExplorerView';
import PerformanceView from './views/PerformanceView';
import { DESIGNER_USER, BRAND_OWNER_USER, ADMIN_USER, MOCK_PROJECTS } from './constants';
import { UserRole, Project, ProjectItem } from './types';

const App: React.FC = () => {
  const [showLanding, setShowLanding] = useState(true);
  const [currentUser, setCurrentUser] = useState(DESIGNER_USER);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleStart = () => {
    setShowLanding(false);
    if (currentUser.role === UserRole.DESIGNER) setActiveTab('dashboard');
    else if (currentUser.role === UserRole.BRAND_OWNER) setActiveTab('owner-dashboard');
    else setActiveTab('admin-dashboard');
  };

  const handleAddToProject = (projectId: string, item: ProjectItem) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const updatedItems = [...(p.items || []), item];
        return {
          ...p,
          items: updatedItems,
          itemsCount: updatedItems.length,
          totalEstimated: p.totalEstimated + item.price
        };
      }
      return p;
    }));
  };

  const switchRole = () => {
    let newUser;
    if (currentUser.role === UserRole.DESIGNER) {
      newUser = BRAND_OWNER_USER;
    } else if (currentUser.role === UserRole.BRAND_OWNER) {
      newUser = ADMIN_USER;
    } else {
      newUser = DESIGNER_USER;
    }
    setCurrentUser(newUser);
    if (newUser.role === UserRole.DESIGNER) setActiveTab('dashboard');
    else if (newUser.role === UserRole.BRAND_OWNER) setActiveTab('owner-dashboard');
    else setActiveTab('admin-dashboard');
  };

  if (showLanding) {
    return <LandingPageView onJoin={handleStart} />;
  }

  const renderContent = () => {
    if (activeTab.startsWith('admin-')) {
      return <AdminPortalView subTab={activeTab} />;
    }

    switch (activeTab) {
      case 'dashboard': return <DashboardView projects={projects} setProjects={setProjects} />;
      case 'catalog-explorer': return <CatalogExplorerView projects={projects} onAddToProject={handleAddToProject} />;
      case 'how-it-works': return <HowItWorksView />;
      case 'projects': return <ProjectsView user={currentUser} projects={projects} setProjects={setProjects} />;
      case 'invoices': return <InvoicesView user={currentUser} />;
      case 'earnings': return <EarningsView />;
      case 'brands': return <BrandsView user={currentUser} />;
      case 'rewards': return <RewardsView user={currentUser} />;
      case 'profile': return <ProfileView user={currentUser} onUpdateUser={setCurrentUser} />;
      case 'performance': return <PerformanceView />;
      case 'owner-dashboard': 
      case 'owner-catalog':
      case 'owner-invoices':
      case 'owner-payouts':
        return <TenantPortalView initialSubTab={activeTab} user={currentUser} />;
      case 'ai-consultant': return <AIConsultantView />;
      default: return <DashboardView projects={projects} setProjects={setProjects} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={currentUser} 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 min-w-0 overflow-y-auto">
        <header className="h-20 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-50">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)} 
              className="lg:hidden p-2 -ml-2 text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
              </svg>
            </button>
            <h2 className="text-lg lg:text-xl font-bold text-slate-900 capitalize serif tracking-tight truncate max-w-[150px] lg:max-w-none">
              {activeTab.replace('owner-', '').replace('admin-', '').replace('-', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center gap-2 lg:gap-6">
            <button 
              onClick={switchRole}
              className="hidden sm:block text-[10px] font-bold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-lg hover:bg-slate-200 transition-colors uppercase tracking-widest border border-slate-200"
            >
              Role: {currentUser.role.split('_').join(' ')}
            </button>
            
            {currentUser.role === UserRole.DESIGNER && (
              <div className="hidden sm:flex items-center gap-4 border-r border-slate-100 pr-6 mr-0 lg:mr-6">
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Points</span>
                  <span className="text-sm font-bold text-indigo-600">{currentUser.points?.toLocaleString()}</span>
                </div>
                <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center text-amber-600 font-bold border border-amber-100 text-xs">
                  {currentUser.tier[0]}
                </div>
              </div>
            )}
            
            <div className="flex items-center gap-2 lg:gap-3">
               <div className="hidden sm:flex w-10 h-10 rounded-xl bg-slate-50 items-center justify-center text-slate-400 hover:text-indigo-600 cursor-pointer transition-all border border-slate-100">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
               </div>
               <img 
                  src={currentUser.avatar} 
                  className="w-9 lg:w-10 h-9 lg:h-10 rounded-xl object-cover shadow-sm border border-slate-200 cursor-pointer" 
                  alt="Avatar" 
                  onClick={() => setActiveTab('profile')}
                />
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
