
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { MOCK_INVOICES, MOCK_DESIGNERS } from '../constants';
import { User, Invoice, UserRole } from '../types';

interface TenantPortalViewProps {
  initialSubTab: string;
  user: User;
}

interface CatalogItem {
  id: string;
  title: string;
  category: string;
  price: number;
  imageUrl: string;
  discount?: number; // Optional discount percentage
}

const TenantPortalView: React.FC<TenantPortalViewProps> = ({ initialSubTab, user }) => {
  // Sync internal tab with sidebar prop
  const getInternalTabFromProp = (tab: string) => {
    if (tab === 'owner-dashboard') return 'overview';
    if (tab === 'owner-payouts') return 'payouts';
    if (tab === 'owner-catalog') return 'catalog';
    return 'invoices';
  };

  const [activeInternalTab, setActiveInternalTab] = useState<'overview' | 'invoices' | 'payouts' | 'catalog'>(
    getInternalTabFromProp(initialSubTab) as any
  );

  useEffect(() => {
    setActiveInternalTab(getInternalTabFromProp(initialSubTab) as any);
  }, [initialSubTab]);

  // Demo State - Persistent for the session
  const [invoices, setInvoices] = useState<Invoice[]>(
    MOCK_INVOICES.filter(inv => inv.brandId === user.associatedBrandId || user.role === UserRole.ADMIN)
  );

  // Search and Filter State for Invoices
  const [invoiceSearchTerm, setInvoiceSearchTerm] = useState('');
  const [invoiceStatusFilter, setInvoiceStatusFilter] = useState<'All' | 'Paid' | 'Pending'>('All');

  const filteredInvoices = useMemo(() => {
    return invoices.filter(inv => {
      const matchesSearch = 
        inv.id.toLowerCase().includes(invoiceSearchTerm.toLowerCase()) || 
        inv.designerName.toLowerCase().includes(invoiceSearchTerm.toLowerCase());
      const matchesStatus = invoiceStatusFilter === 'All' || inv.status === invoiceStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [invoices, invoiceSearchTerm, invoiceStatusFilter]);

  // Search and Filter State for Payouts
  const [payoutSearchTerm, setPayoutSearchTerm] = useState('');
  const [payoutStatusFilter, setPayoutStatusFilter] = useState<'All' | 'Available' | 'PaidOut'>('All');

  const filteredPayoutInvoices = useMemo(() => {
    return invoices
      .filter(inv => inv.commissionStatus !== 'Pending')
      .filter(inv => {
        const matchesSearch = 
          inv.id.toLowerCase().includes(payoutSearchTerm.toLowerCase()) || 
          inv.designerName.toLowerCase().includes(payoutSearchTerm.toLowerCase());
        const matchesStatus = payoutStatusFilter === 'All' || inv.commissionStatus === payoutStatusFilter;
        return matchesSearch && matchesStatus;
      });
  }, [invoices, payoutSearchTerm, payoutStatusFilter]);

  // Catalog State
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([
    { id: 'c1', title: 'Premium Walnut Sofa', category: 'Living Room', price: 12500, imageUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400', discount: 15 },
    { id: 'c2', title: 'Marble Center Table', category: 'Living Room', price: 4200, imageUrl: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=400' },
  ]);

  // Modal State
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isCatalogModalOpen, setIsCatalogModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedCatalogItem, setSelectedCatalogItem] = useState<CatalogItem | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form State for Invoice CRUD
  const [invoiceForm, setInvoiceForm] = useState({
    id: '',
    designerId: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Paid' as 'Paid' | 'Pending',
    items: '',
    commissionRate: '10' 
  });

  // Form State for Catalog
  const [catalogForm, setCatalogForm] = useState({
    title: '',
    category: 'Furniture',
    price: '',
    discount: '',
    image: null as File | null,
    imageUrl: ''
  });

  const catalogFileInputRef = useRef<HTMLInputElement>(null);

  // Commission Calculation logic for the form
  const calculatedCommission = useMemo(() => {
    const amt = parseFloat(invoiceForm.amount) || 0;
    const rate = parseFloat(invoiceForm.commissionRate) || 0;
    return (amt * (rate / 100));
  }, [invoiceForm.amount, invoiceForm.commissionRate]);

  // Commission Payout State
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Bank Transfer' | 'Check' | 'Online'>('Bank Transfer');
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Data for overview charts and stats
  const designerStats = useMemo(() => {
    const stats: Record<string, { name: string; totalSales: number; commission: number; count: number; avatar: string }> = {};
    invoices.forEach(inv => {
      if (!stats[inv.designerId]) {
        const designer = MOCK_DESIGNERS.find(d => d.id === inv.designerId);
        stats[inv.designerId] = { 
          name: inv.designerName, 
          totalSales: 0, 
          commission: 0, 
          count: 0,
          avatar: designer?.avatar || `https://i.pravatar.cc/150?u=${inv.designerId}`
        };
      }
      stats[inv.designerId].totalSales += inv.amount;
      stats[inv.designerId].commission += inv.commissionAmount;
      stats[inv.designerId].count += 1;
    });
    return Object.values(stats).sort((a, b) => b.totalSales - a.totalSales);
  }, [invoices]);

  const salesTrendData = [
    { name: 'Week 1', sales: 42000 },
    { name: 'Week 2', sales: 38000 },
    { name: 'Week 3', sales: 55000 },
    { name: 'Week 4', sales: 49000 },
  ];

  // --- Handlers ---

  const handleOpenInvoiceModal = (inv?: Invoice) => {
    setErrorMessage(null);
    if (inv) {
      setSelectedInvoice(inv);
      setInvoiceForm({
        id: inv.id,
        designerId: inv.designerId,
        amount: inv.amount.toString(),
        date: inv.date,
        status: inv.status as any,
        items: inv.items.join(', '),
        commissionRate: (inv.commissionRate * 100).toString()
      });
    } else {
      setSelectedInvoice(null);
      setInvoiceForm({
        id: `INV-${Math.floor(Math.random() * 10000)}`,
        designerId: MOCK_DESIGNERS[0].id,
        amount: '',
        date: new Date().toISOString().split('T')[0],
        status: 'Paid',
        items: '',
        commissionRate: '10'
      });
    }
    setIsInvoiceModalOpen(true);
  };

  const handleOpenCatalogModal = (item?: CatalogItem) => {
    setErrorMessage(null);
    if (item) {
      setSelectedCatalogItem(item);
      setCatalogForm({
        title: item.title,
        category: item.category,
        price: item.price.toString(),
        discount: item.discount?.toString() || '',
        image: null,
        imageUrl: item.imageUrl
      });
    } else {
      setSelectedCatalogItem(null);
      setCatalogForm({ title: '', category: 'Furniture', price: '', discount: '', image: null, imageUrl: '' });
    }
    setIsCatalogModalOpen(true);
  };

  const handleSaveInvoice = () => {
    try {
      const designer = MOCK_DESIGNERS.find(d => d.id === invoiceForm.designerId);
      if (!designer) throw new Error("يرجى اختيار مصمم صالح.");

      const amountNum = parseFloat(invoiceForm.amount);
      if (isNaN(amountNum) || amountNum <= 0) throw new Error("يرجى إدخال مبلغ صحيح.");

      const rateNum = parseFloat(invoiceForm.commissionRate) / 100;
      const commissionAmount = amountNum * rateNum;

      const newInv: Invoice = {
        id: invoiceForm.id,
        brandId: user.associatedBrandId || 'b1',
        brandName: user.company || 'My Brand',
        designerId: designer.id,
        designerName: designer.name,
        date: invoiceForm.date,
        amount: amountNum,
        status: invoiceForm.status,
        items: invoiceForm.items.split(',').map(i => i.trim()),
        commissionRate: rateNum,
        commissionAmount: commissionAmount,
        commissionStatus: invoiceForm.status === 'Paid' ? 'Available' : 'Pending'
      };

      if (selectedInvoice) {
        setInvoices(prev => prev.map(inv => inv.id === selectedInvoice.id ? newInv : inv));
      } else {
        setInvoices(prev => [newInv, ...prev]);
      }
      setIsInvoiceModalOpen(false);
      setErrorMessage(null);
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ غير متوقع.");
    }
  };

  const handleSaveCatalogItem = () => {
    setErrorMessage(null);
    try {
      if (!catalogForm.title) throw new Error("يرجى إدخال اسم المنتج.");
      if (!catalogForm.imageUrl) throw new Error("يرجى رفع صورة للمنتج.");
      
      const priceNum = parseFloat(catalogForm.price);
      if (isNaN(priceNum) || priceNum < 0) throw new Error("يرجى إدخال سعر صحيح.");

      const discountNum = catalogForm.discount ? parseFloat(catalogForm.discount) : undefined;
      if (discountNum !== undefined && (isNaN(discountNum) || discountNum < 0 || discountNum > 100)) {
        throw new Error("يرجى إدخال نسبة خصم صحيحة (0-100).");
      }

      const newItem: CatalogItem = {
        id: selectedCatalogItem ? selectedCatalogItem.id : `c-${Math.random().toString(36).substr(2, 9)}`,
        title: catalogForm.title,
        category: catalogForm.category,
        price: priceNum,
        imageUrl: catalogForm.imageUrl,
        discount: discountNum
      };

      if (selectedCatalogItem) {
        setCatalogItems(prev => prev.map(item => item.id === selectedCatalogItem.id ? newItem : item));
      } else {
        setCatalogItems(prev => [newItem, ...prev]);
      }
      
      setCatalogForm({ title: '', category: 'Furniture', price: '', discount: '', image: null, imageUrl: '' });
      setIsCatalogModalOpen(false);
      setSelectedCatalogItem(null);
    } catch (err: any) {
      setErrorMessage(err.message || "حدث خطأ أثناء حفظ المنتج.");
    }
  };

  const handleCatalogImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCatalogForm({ ...catalogForm, image: file, imageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteInvoice = (id: string) => {
    if (window.confirm("Are you sure you want to delete this sales record?")) {
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    }
  };

  const handlePayoutClick = (inv: Invoice) => {
    setErrorMessage(null);
    setSelectedInvoice(inv);
    setIsPayoutModalOpen(true);
  };

  const handleProcessPayout = () => {
    if (!paymentProof) {
      setErrorMessage("إثبات الدفع مطلوب! يرجى إرفاق صورة التحويل أو الإيصال.");
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      setInvoices(prev => prev.map(inv => 
        inv.id === selectedInvoice?.id 
          ? { 
              ...inv, 
              commissionStatus: 'PaidOut', 
              paymentMethod, 
              paymentDate: new Date().toISOString().split('T')[0],
              paymentProofUrl: URL.createObjectURL(paymentProof) 
            } 
          : inv
      ));
      setIsProcessing(false);
      setIsPayoutModalOpen(false);
      setSelectedInvoice(null);
      setPaymentProof(null);
      setErrorMessage(null);
    }, 2000);
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Internal Navigation */}
      <div className="flex p-1.5 bg-slate-100 rounded-2xl w-fit border border-slate-200 shadow-inner">
        {[
          { id: 'overview', label: 'Dashboard Overview' },
          { id: 'invoices', label: 'Sales Invoices' },
          { id: 'payouts', label: 'Commission Payouts' },
          { id: 'catalog', label: 'Shop Catalog' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveInternalTab(tab.id as any);
              setErrorMessage(null);
            }}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeInternalTab === tab.id ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeInternalTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Sales Record</p>
                <h3 className="text-4xl font-bold text-slate-900">AED {invoices.reduce((a, b) => a + b.amount, 0).toLocaleString()}</h3>
                <div className="mt-4 flex items-center gap-2 text-emerald-600 text-xs font-bold">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                  +12.5% vs Last Quarter
                </div>
              </div>
            </div>

            <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 relative group overflow-hidden">
              <div className="relative z-10">
                <p className="text-[10px] font-bold text-indigo-200 uppercase tracking-widest mb-1">Pending Payouts</p>
                <h3 className="text-4xl font-bold">AED {invoices.filter(i => i.commissionStatus === 'Available').reduce((a, b) => a + b.commissionAmount, 0).toLocaleString()}</h3>
                <p className="text-xs text-indigo-100 mt-4 opacity-80">Ready to be sent to designers</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm h-[400px]">
              <h3 className="text-lg font-bold text-slate-900 serif mb-8">Sales Trends</h3>
              <ResponsiveContainer width="100%" height="80%">
                <AreaChart data={salesTrendData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} />
                  <Tooltip />
                  <Area type="monotone" dataKey="sales" stroke="#6366f1" fillOpacity={1} fill="url(#colorSales)" strokeWidth={4} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
              <h3 className="text-lg font-bold text-slate-900 serif mb-8">Designer Leaderboard (Most Purchases)</h3>
              <div className="space-y-6">
                {designerStats.slice(0, 5).map((designer, idx) => (
                  <div key={idx} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-sm group-hover:scale-110 transition-transform">
                        <img src={designer.avatar} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{designer.name}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{designer.count} Sales Invoices</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-900">AED {designer.totalSales.toLocaleString()}</p>
                      <div className="w-32 h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                        <div 
                          className="h-full bg-indigo-500 rounded-full" 
                          style={{ width: `${(designer.totalSales / (designerStats[0]?.totalSales || 1)) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeInternalTab === 'invoices' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="flex flex-1 items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                   <input 
                     type="text" 
                     placeholder="Search ID or Designer..." 
                     className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm transition-all"
                     value={invoiceSearchTerm}
                     onChange={(e) => setInvoiceSearchTerm(e.target.value)}
                   />
                   <svg className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <select 
                   className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none shadow-sm cursor-pointer hover:border-indigo-300 transition-all"
                   value={invoiceStatusFilter}
                   onChange={(e) => setInvoiceStatusFilter(e.target.value as any)}
                >
                   <option value="All">All Statuses</option>
                   <option value="Paid">Paid Only</option>
                   <option value="Pending">Pending Only</option>
                </select>
             </div>
             <button 
              onClick={() => handleOpenInvoiceModal()}
              className="px-6 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all transform hover:-translate-y-1"
            >
              + Record New Sale
            </button>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/30">
              <h2 className="text-xl font-bold text-slate-900 serif">Sales History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Reference</th>
                    <th className="px-8 py-4">Designer</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Total Amount</th>
                    <th className="px-8 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredInvoices.length > 0 ? filteredInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-8 py-6">
                        <div className="text-sm font-bold text-slate-900">{inv.id}</div>
                        <div className="text-[10px] text-slate-400">{inv.date}</div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <img src={MOCK_DESIGNERS.find(d => d.id === inv.designerId)?.avatar} className="w-8 h-8 rounded-full border border-slate-100" />
                          <span className="text-sm font-bold text-slate-700">{inv.designerName}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase ${
                          inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {inv.status}
                        </span>
                      </td>
                      <td className="px-8 py-6 text-sm font-bold text-slate-900">AED {inv.amount.toLocaleString()}</td>
                      <td className="px-8 py-6 text-right space-x-2">
                        <button onClick={() => handleOpenInvoiceModal(inv)} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                        <button onClick={() => handleDeleteInvoice(inv.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-8 py-12 text-center text-slate-400 italic text-sm">No sales records found matching your criteria.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeInternalTab === 'payouts' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
             <div className="flex flex-1 items-center gap-4">
                <div className="relative flex-1 max-w-sm">
                   <input 
                     type="text" 
                     placeholder="Search Designer or Ref..." 
                     className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none shadow-sm transition-all"
                     value={payoutSearchTerm}
                     onChange={(e) => setPayoutSearchTerm(e.target.value)}
                   />
                   <svg className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                </div>
                <select 
                   className="px-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 outline-none shadow-sm cursor-pointer hover:border-indigo-300 transition-all"
                   value={payoutStatusFilter}
                   onChange={(e) => setPayoutStatusFilter(e.target.value as any)}
                >
                   <option value="All">All Payout Statuses</option>
                   <option value="Available">Ready to Process</option>
                   <option value="PaidOut">Paid Out Only</option>
                </select>
             </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-8 border-b border-slate-100 bg-slate-50/30">
              <h2 className="text-xl font-bold text-slate-900 serif">Commission Payout Management</h2>
              <p className="text-xs text-slate-500 mt-1">Review and process payouts to your designer network.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                  <tr>
                    <th className="px-8 py-4">Reference</th>
                    <th className="px-8 py-4">Designer</th>
                    <th className="px-8 py-4">Commission Value</th>
                    <th className="px-8 py-4">Proof</th>
                    <th className="px-8 py-4 text-right">Payout Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPayoutInvoices.length > 0 ? filteredPayoutInvoices.map((inv) => (
                    <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="text-sm font-bold text-slate-900">{inv.id}</div>
                        <div className="text-[10px] text-slate-400">{inv.date}</div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <img src={MOCK_DESIGNERS.find(d => d.id === inv.designerId)?.avatar} className="w-8 h-8 rounded-full border border-slate-100" />
                          <span className="text-sm font-bold text-slate-700">{inv.designerName}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-bold text-emerald-600">AED {inv.commissionAmount.toLocaleString()}</div>
                        <div className="text-[9px] text-slate-400 uppercase font-bold">@ {inv.commissionRate * 100}%</div>
                      </td>
                      <td className="px-8 py-6">
                        {inv.paymentProofUrl ? (
                          <a href={inv.paymentProofUrl} target="_blank" className="flex items-center gap-1.5 text-indigo-600 text-[10px] font-bold hover:underline">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            View Receipt
                          </a>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-300 italic">No proof uploaded</span>
                        )}
                      </td>
                      <td className="px-8 py-6 text-right">
                        {inv.commissionStatus === 'Available' ? (
                          <button 
                            onClick={() => handlePayoutClick(inv)}
                            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
                          >
                            Process Payment
                          </button>
                        ) : (
                          <div className="flex flex-col items-end">
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[9px] font-bold uppercase">Paid & Verified</span>
                            <span className="text-[8px] text-slate-400 mt-1 uppercase font-bold tracking-widest">{inv.paymentMethod} • {inv.paymentDate}</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-8 py-12 text-center text-slate-400 italic text-sm">No commissions found matching your filters.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeInternalTab === 'catalog' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 serif">Shop Catalog</h2>
              <p className="text-sm text-slate-500">Manage products and gallery images displayed to designers.</p>
            </div>
            <button 
              onClick={() => handleOpenCatalogModal()}
              className="px-6 py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition-all"
            >
              + Add New Item
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {catalogItems.map(item => (
              <div key={item.id} className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden group shadow-sm hover:shadow-md transition-all relative">
                <div className="h-48 relative">
                  <img src={item.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt={item.title} />
                  {item.discount && item.discount > 0 && (
                    <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg z-10 animate-bounce">
                      {item.discount}% OFF
                    </div>
                  )}
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenCatalogModal(item)} className="p-2 bg-white/90 rounded-lg text-indigo-600 hover:bg-indigo-50 shadow-sm transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button onClick={() => setCatalogItems(catalogItems.filter(i => i.id !== item.id))} className="p-2 bg-white/90 rounded-lg text-red-500 hover:bg-red-50 shadow-sm transition-all">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">{item.category}</span>
                  <h4 className="font-bold text-slate-900 mt-1">{item.title}</h4>
                  <div className="mt-2 flex items-center gap-2">
                    <p className={`font-black ${item.discount ? 'text-red-600 text-sm' : 'text-slate-700 text-sm'}`}>
                      AED {item.discount ? (item.price * (1 - item.discount / 100)).toLocaleString() : item.price.toLocaleString()}
                    </p>
                    {item.discount && (
                      <p className="text-[10px] text-slate-400 line-through">AED {item.price.toLocaleString()}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {catalogItems.length === 0 && (
              <div className="col-span-full py-20 text-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem]">
                 <p className="text-slate-400 italic">Your catalog is empty. Start adding products!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Catalog Modal */}
      {isCatalogModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
                 <h3 className="text-2xl font-bold text-slate-900 serif">{selectedCatalogItem ? 'Update Product' : 'Add Product to Catalog'}</h3>
                 <button onClick={() => { setIsCatalogModalOpen(false); setSelectedCatalogItem(null); }} className="p-2 bg-white text-slate-400 rounded-full border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              <div className="p-10 space-y-6">
                 {errorMessage && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 animate-in shake duration-300">
                       <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       <p className="text-xs font-bold text-red-700">{errorMessage}</p>
                    </div>
                 )}

                 <div className="space-y-4">
                    <div 
                      onClick={() => catalogFileInputRef.current?.click()}
                      className={`h-48 border-2 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center gap-4 transition-all cursor-pointer overflow-hidden ${
                        catalogForm.imageUrl ? 'border-indigo-500' : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      {catalogForm.imageUrl ? (
                        <img src={catalogForm.imageUrl} className="w-full h-full object-cover" />
                      ) : (
                        <>
                          <svg className="w-10 h-10 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Upload Product Photo</span>
                        </>
                      )}
                      <input type="file" ref={catalogFileInputRef} className="hidden" accept="image/*" onChange={handleCatalogImageChange} />
                    </div>
                    
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Product Title</label>
                       <input 
                         type="text" 
                         className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                         placeholder="e.g. Italian Leather Sofa" 
                         value={catalogForm.title} 
                         onChange={e => setCatalogForm({...catalogForm, title: e.target.value})} 
                       />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Category</label>
                          <select 
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm outline-none"
                            value={catalogForm.category}
                            onChange={e => setCatalogForm({...catalogForm, category: e.target.value})}
                          >
                             <option value="Furniture">Furniture</option>
                             <option value="Lighting">Lighting</option>
                             <option value="Textiles">Textiles</option>
                             <option value="Living Room">Living Room</option>
                             <option value="Bedroom">Bedroom</option>
                          </select>
                       </div>
                       <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Price (AED)</label>
                          <input 
                            type="number" 
                            className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
                            placeholder="0.00" 
                            value={catalogForm.price} 
                            onChange={e => setCatalogForm({...catalogForm, price: e.target.value})} 
                          />
                       </div>
                    </div>

                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1 flex items-center justify-between">
                          <span>Discount Rate (%)</span>
                          <span className="text-[8px] text-slate-300 font-bold uppercase">Optional / اختياري</span>
                       </label>
                       <input 
                         type="number" 
                         className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-red-500 outline-none text-red-600 font-bold" 
                         placeholder="0 (e.g. 15 for 15% OFF)" 
                         value={catalogForm.discount} 
                         onChange={e => setCatalogForm({...catalogForm, discount: e.target.value})} 
                       />
                    </div>
                 </div>

                 <button onClick={handleSaveCatalogItem} className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl hover:bg-indigo-700 transition-all">
                    {selectedCatalogItem ? 'Update Item' : 'Publish to Catalog'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Invoice Form Modal */}
      {isInvoiceModalOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
              <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
                 <h3 className="text-2xl font-bold text-slate-900 serif">{selectedInvoice ? 'Update Sale Record' : 'Record New Sale'}</h3>
                 <button onClick={() => setIsInvoiceModalOpen(false)} className="p-2 bg-white text-slate-400 rounded-full border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>
              <div className="p-10 space-y-6">
                 {errorMessage && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3">
                       <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       <p className="text-xs font-bold text-red-700">{errorMessage}</p>
                    </div>
                 )}

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Reference ID</label>
                       <input disabled className="w-full px-5 py-4 bg-slate-100 border border-slate-100 rounded-2xl text-sm font-bold text-slate-500" value={invoiceForm.id} />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Sale Date</label>
                       <input type="date" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm" value={invoiceForm.date} onChange={e => setInvoiceForm({...invoiceForm, date: e.target.value})} />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Select Purchasing Designer</label>
                    <select className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm" value={invoiceForm.designerId} onChange={e => setInvoiceForm({...invoiceForm, designerId: e.target.value})}>
                       {MOCK_DESIGNERS.map(d => <option key={d.id} value={d.id}>{d.name} ({d.company})</option>)}
                    </select>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Amount (AED)</label>
                       <input type="number" className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-bold text-indigo-600" placeholder="0.00" value={invoiceForm.amount} onChange={e => setInvoiceForm({...invoiceForm, amount: e.target.value})} />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Invoice Status</label>
                       <select className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm" value={invoiceForm.status} onChange={e => setInvoiceForm({...invoiceForm, status: e.target.value as any})}>
                          <option value="Paid">Paid (Confirmed)</option>
                          <option value="Pending">Pending Payment</option>
                       </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-50">
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Commission Rate (%)</label>
                       <input 
                         type="number" 
                         readOnly
                         className="w-full px-5 py-4 bg-slate-100 border border-slate-100 rounded-2xl text-sm font-bold text-emerald-600 cursor-not-allowed" 
                         placeholder="10" 
                         value={invoiceForm.commissionRate} 
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Commission Amount (AED)</label>
                       <div className="w-full px-5 py-4 bg-emerald-50 border border-emerald-100 rounded-2xl text-sm font-black text-emerald-700">
                         {calculatedCommission.toLocaleString()}
                       </div>
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1">Products Sold</label>
                    <textarea className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm resize-none h-24" placeholder="e.g. Modern Sofa, Marble Table" value={invoiceForm.items} onChange={e => setInvoiceForm({...invoiceForm, items: e.target.value})} />
                 </div>
                 <button onClick={handleSaveInvoice} className="w-full py-5 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all mt-4">
                    {selectedInvoice ? 'Update Sales Entry' : 'Register Sale & Apply Commission'}
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Commission Payout Modal */}
      {isPayoutModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
           <div className="bg-white rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 border border-white/20">
              <div className="p-10 border-b border-slate-100 bg-indigo-50/20 flex items-center justify-between">
                 <div>
                    <h3 className="text-2xl font-bold text-slate-900 serif">Authorize Payout</h3>
                    <p className="text-xs text-slate-500 mt-1">Recipient: <span className="font-bold text-slate-800">{selectedInvoice.designerName}</span></p>
                 </div>
                 <button onClick={() => setIsPayoutModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white text-slate-400 rounded-full border border-slate-200">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                 </button>
              </div>

              <div className="p-10 space-y-8">
                 {errorMessage && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3">
                       <svg className="w-5 h-5 text-red-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                       <p className="text-xs font-bold text-red-700">{errorMessage}</p>
                    </div>
                 )}

                 <div className="flex items-center justify-between p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                    <div>
                       <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Commission Value</p>
                       <p className="text-3xl font-bold text-emerald-800">AED {selectedInvoice.commissionAmount.toLocaleString()}</p>
                    </div>
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm">
                       <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                    </div>
                 </div>

                 <div className="space-y-6">
                    <div>
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3 px-1">Payment Method</label>
                       <div className="grid grid-cols-2 gap-3">
                          {[
                            { id: 'Bank Transfer', label: 'Bank Transfer (تحويل)' },
                            { id: 'Cash', label: 'Cash (نقدي)' },
                            { id: 'Check', label: 'Check (شيك)' },
                            { id: 'Online', label: 'Online Portal' }
                          ].map(method => (
                            <button
                              key={method.id}
                              onClick={() => setPaymentMethod(method.id as any)}
                              className={`p-4 rounded-2xl border text-xs font-bold transition-all text-left flex items-center gap-3 ${
                                paymentMethod === method.id 
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg' 
                                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-200'
                              }`}
                            >
                              <div className={`w-2 h-2 rounded-full ${paymentMethod === method.id ? 'bg-white' : 'bg-slate-200'}`}></div>
                              {method.label}
                            </button>
                          ))}
                       </div>
                    </div>

                    <div className="space-y-3">
                       <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-1 flex items-center justify-between">
                          <span>Upload Proof of Payment</span>
                          <span className="text-red-500 text-[8px] font-bold">Mandatory / إجباري</span>
                       </label>
                       <div 
                         onClick={() => fileInputRef.current?.click()}
                         className={`p-10 border-2 border-dashed rounded-[2.5rem] transition-all flex flex-col items-center justify-center gap-4 cursor-pointer group ${
                           paymentProof ? 'bg-emerald-50 border-emerald-500/50' : 'bg-slate-50 border-slate-200 hover:border-indigo-300 hover:bg-white'
                         }`}
                       >
                          <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setPaymentProof(e.target.files?.[0] || null)} accept="image/*,.pdf" />
                          <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center transition-colors shadow-sm ${
                            paymentProof ? 'bg-emerald-500 text-white' : 'bg-white text-slate-400 group-hover:text-indigo-600'
                          }`}>
                             {paymentProof ? (
                               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                             ) : (
                               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                             )}
                          </div>
                          <div className="text-center">
                             <p className="text-[11px] font-bold text-slate-900 uppercase tracking-widest">{paymentProof ? 'Proof Attached' : 'Attach Transfer Receipt'}</p>
                             <p className="text-[10px] text-slate-400 mt-1">{paymentProof ? paymentProof.name : 'Click to browse files (JPEG, PDF)'}</p>
                          </div>
                       </div>
                    </div>
                 </div>

                 <div className="pt-4 flex gap-4">
                    <button 
                      onClick={() => setIsPayoutModalOpen(false)}
                      className="flex-1 py-5 text-slate-500 font-bold text-sm hover:bg-slate-50 rounded-2xl transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      disabled={isProcessing || !paymentProof}
                      onClick={handleProcessPayout}
                      className={`flex-1 py-5 rounded-2xl font-bold text-sm shadow-xl transition-all flex items-center justify-center gap-3 ${
                        isProcessing || !paymentProof 
                        ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                        : 'bg-indigo-600 text-white shadow-indigo-100 hover:bg-indigo-700'
                      }`}
                    >
                      {isProcessing ? (
                        <>
                           <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                           Authenticating...
                        </>
                      ) : 'Confirm & Mark as Paid'}
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default TenantPortalView;
