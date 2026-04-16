
import React, { useState } from 'react';
import { MOCK_INVOICES } from '../constants';
import { Invoice, User } from '../types';

interface InvoicesViewProps {
  user: User;
}

const InvoicesView: React.FC<InvoicesViewProps> = ({ user }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  // Filter invoices to only show those belonging to the current designer
  const filteredInvoices = MOCK_INVOICES.filter(inv => 
    inv.designerId === user.id && (
      inv.brandName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      inv.id.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const getCommissionStatusColor = (status: string) => {
    switch (status) {
      case 'Available': return 'bg-emerald-500';
      case 'PaidOut': return 'bg-indigo-500';
      case 'Pending': return 'bg-amber-500';
      default: return 'bg-slate-300';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 serif">Purchase History</h1>
          <p className="text-slate-500 text-sm">Detailed record of all transactions across mall brands.</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search invoices..." 
              className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export All
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice ID</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Brand</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Invoice Status</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Commission</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.length > 0 ? filteredInvoices.map((inv) => (
                <tr 
                  key={inv.id} 
                  onClick={() => setSelectedInvoice(inv)}
                  className="hover:bg-indigo-50/30 transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4 text-sm font-medium text-indigo-600">{inv.id}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-slate-900">{inv.brandName}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">{inv.date}</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-900">AED {inv.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                      inv.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${getCommissionStatusColor(inv.commissionStatus)}`}></span>
                      <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">
                        {inv.commissionStatus}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic text-sm">No invoices found for your account.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Detail Sidebar/Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-sm">
           <div className="w-full max-w-md bg-white h-full shadow-2xl animate-in slide-in-from-right duration-300">
              <div className="p-8 h-full flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-xl font-bold text-slate-900">Invoice Details</h3>
                  <button onClick={() => setSelectedInvoice(null)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>

                <div className="space-y-6 flex-1">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-1">Invoice ID</p>
                    <p className="text-lg font-bold text-slate-900">{selectedInvoice.id}</p>
                    <div className="flex justify-between mt-4">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Date</p>
                        <p className="text-sm font-semibold">{selectedInvoice.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Status</p>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${selectedInvoice.status === 'Paid' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>{selectedInvoice.status}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Items Purchased</h4>
                    <div className="space-y-3">
                      {selectedInvoice.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between py-2 border-b border-slate-50">
                          <span className="text-sm text-slate-700 font-medium">{item}</span>
                          <span className="text-sm font-bold text-slate-900">1x</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100">
                     <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-slate-500">Subtotal</span>
                        <span className="text-sm font-medium">AED {selectedInvoice.amount.toLocaleString()}</span>
                     </div>
                     <div className="flex justify-between items-center text-xl font-bold text-slate-900 mt-4">
                        <span>Total</span>
                        <span>AED {selectedInvoice.amount.toLocaleString()}</span>
                     </div>
                  </div>

                  <div className="pt-4 mt-4 bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                    <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2">Commission Detail</p>
                    <div className="flex items-center justify-between">
                       <span className="text-sm font-bold text-indigo-700">AED {selectedInvoice.commissionAmount.toLocaleString()}</span>
                       <div className="flex items-center gap-1.5">
                         <span className={`w-2 h-2 rounded-full ${getCommissionStatusColor(selectedInvoice.commissionStatus)}`}></span>
                         <span className="text-[10px] font-bold text-indigo-600 uppercase">{selectedInvoice.commissionStatus}</span>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="pt-8 space-y-3">
                  <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                    Download PDF Receipt
                  </button>
                  <button className="w-full py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all">
                    Report an Issue
                  </button>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default InvoicesView;
