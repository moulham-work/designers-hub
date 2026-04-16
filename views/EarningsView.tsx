import React, { useState, useMemo } from 'react';
import { MOCK_INVOICES, CURRENT_USER } from '../constants';
import { Invoice } from '../types';

const EarningsView: React.FC = () => {
  const designerInvoices = useMemo(() => 
    MOCK_INVOICES.filter(inv => inv.designerId === CURRENT_USER.id),
  []);
  
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isRequesting, setIsRequesting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState(false);

  const availableInvoices = designerInvoices.filter(inv => inv.commissionStatus === 'Available');
  
  const totalEarned = designerInvoices.reduce((acc, inv) => acc + inv.commissionAmount, 0);
  const availableNow = availableInvoices.reduce((acc, inv) => acc + inv.commissionAmount, 0);
  const pending = designerInvoices
    .filter(inv => inv.commissionStatus === 'Pending')
    .reduce((acc, inv) => acc + inv.commissionAmount, 0);

  const selectedInvoices = designerInvoices.filter(inv => selectedIds.has(inv.id));
  const selectedTotal = selectedInvoices.reduce((acc, inv) => acc + inv.commissionAmount, 0);

  const handleToggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === availableInvoices.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(availableInvoices.map(inv => inv.id)));
    }
  };

  const handleRequestPayout = () => {
    setIsRequesting(true);
    // Simulate API call and notification to tenant
    setTimeout(() => {
      setIsRequesting(false);
      setShowConfirmModal(false);
      setRequestSuccess(true);
      setSelectedIds(new Set());
      setTimeout(() => setRequestSuccess(false), 5000);
    }, 2000);
  };

  return (
    <div className="space-y-8 pb-20 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 serif">Earnings & Commissions</h1>
          <p className="text-slate-500 text-sm">Track your design project commissions and payouts in AED.</p>
        </div>
        <div className="flex items-center gap-3">
          {requestSuccess && (
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-xs font-bold border border-emerald-100 animate-in slide-in-from-right-4">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
              Request sent to Brand Owners
            </div>
          )}
          <button 
            onClick={() => setShowConfirmModal(true)}
            disabled={selectedIds.size === 0}
            className={`px-6 py-3 rounded-2xl font-bold shadow-lg transition-all transform hover:-translate-y-1 flex items-center gap-2 ${
              selectedIds.size > 0 
              ? 'bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700' 
              : 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            Request Payout {selectedIds.size > 0 && `(${selectedIds.size})`}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Total Lifetime Earnings</p>
          <h3 className="text-3xl font-bold text-slate-900">AED {totalEarned.toLocaleString()}</h3>
          <p className="text-xs text-slate-400 mt-2">Across {designerInvoices.length} transactions</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm relative overflow-hidden">
          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Available for Payout</p>
          <h3 className="text-3xl font-bold text-indigo-600">AED {availableNow.toLocaleString()}</h3>
          <div className="mt-4 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-xs text-emerald-600 font-bold uppercase">Ready to claim</span>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -translate-y-1/2 translate-x-1/2 opacity-30"></div>
        </div>
        <div className="bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Pending Commission</p>
          <h3 className="text-3xl font-bold text-amber-500">AED {pending.toLocaleString()}</h3>
          <p className="text-xs text-slate-400 mt-2">Waiting for client payment confirmation</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
           <div>
              <h3 className="text-lg font-bold text-slate-900">Commission Breakdown</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Select available items to request payment</p>
           </div>
           {availableInvoices.length > 0 && (
             <button 
              onClick={handleSelectAll}
              className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-widest"
             >
               {selectedIds.size === availableInvoices.length ? 'Deselect All' : 'Select All Available'}
             </button>
           )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              <tr>
                <th className="px-8 py-4 w-10 text-center">
                  {/* Master Checkbox */}
                </th>
                <th className="px-8 py-4">Ref / Brand</th>
                <th className="px-8 py-4">Base Amount</th>
                <th className="px-8 py-4">Rate</th>
                <th className="px-8 py-4">Commission</th>
                <th className="px-8 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {designerInvoices.map((inv) => (
                <tr 
                  key={inv.id} 
                  className={`transition-colors ${
                    selectedIds.has(inv.id) ? 'bg-indigo-50/50' : 'hover:bg-slate-50/50'
                  } ${inv.commissionStatus !== 'Available' ? 'opacity-60' : ''}`}
                >
                  <td className="px-8 py-6 text-center">
                    {inv.commissionStatus === 'Available' ? (
                      <button 
                        onClick={() => handleToggleSelect(inv.id)}
                        className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${
                          selectedIds.has(inv.id) 
                          ? 'bg-indigo-600 border-indigo-600 text-white' 
                          : 'border-slate-300 bg-white hover:border-indigo-400'
                        }`}
                      >
                        {selectedIds.has(inv.id) && <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>}
                      </button>
                    ) : (
                      <div className="w-5 h-5 rounded-md border-2 border-slate-100 bg-slate-50/50 flex items-center justify-center cursor-not-allowed">
                        <svg className="w-3 h-3 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                      </div>
                    )}
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-sm font-bold text-slate-900">{inv.brandName}</div>
                    <div className="text-[10px] text-slate-400">#{inv.id} • {inv.date}</div>
                  </td>
                  <td className="px-8 py-6 text-sm font-medium text-slate-600">
                    AED {inv.amount.toLocaleString()}
                  </td>
                  <td className="px-8 py-6">
                    <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">{(inv.commissionRate * 100)}%</span>
                  </td>
                  <td className="px-8 py-6 text-sm font-bold text-emerald-600">
                    +AED {inv.commissionAmount.toLocaleString()}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${
                      inv.commissionStatus === 'Available' ? 'bg-emerald-100 text-emerald-700' :
                      inv.commissionStatus === 'PaidOut' ? 'bg-indigo-100 text-indigo-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {inv.commissionStatus === 'Available' ? 'Available' : 
                       inv.commissionStatus === 'PaidOut' ? 'Paid Out' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-900 serif">Confirm Payout Request</h3>
              <button onClick={() => setShowConfirmModal(false)} className="text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs text-slate-500 font-bold uppercase">Selected Items</span>
                  <span className="text-sm font-bold text-slate-900">{selectedIds.size}</span>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                  <span className="text-xs text-slate-500 font-bold uppercase">Total Request</span>
                  <span className="text-xl font-black text-emerald-600">AED {selectedTotal.toLocaleString()}</span>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                <svg className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <p className="text-[11px] text-indigo-700 leading-relaxed">
                  Submitting this request will notify the respective <strong>Brand Owners</strong> to review and process your commission payments via the Hub.
                </p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all text-sm"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleRequestPayout}
                  disabled={isRequesting}
                  className="flex-1 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 shadow-xl shadow-emerald-100 transition-all text-sm flex items-center justify-center gap-2"
                >
                  {isRequesting ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Sending...
                    </>
                  ) : 'Confirm Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EarningsView;