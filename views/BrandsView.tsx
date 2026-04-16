
import React, { useState } from 'react';
import { MOCK_BRANDS } from '../constants';
import { Brand, User, UserRole } from '../types';

interface BrandsViewProps {
  user: User;
}

interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
}

const BrandsView: React.FC<BrandsViewProps> = ({ user }) => {
  const [brands, setBrands] = useState<Brand[]>(MOCK_BRANDS);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [filter, setFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);

  // Admin CRUD permissions
  const isAdmin = user.role === UserRole.ADMIN;

  const [formData, setFormData] = useState({
    name: '',
    category: 'Furniture',
    floor: 'Ground Floor',
    description: '',
    logo: 'https://picsum.photos/seed/brand/100/100'
  });

  const filteredBrands = filter === 'All' 
    ? brands 
    : brands.filter(b => b.category === filter);

  const categories = ['All', 'Furniture', 'Lighting', 'Textiles'];

  // Simulated products for the catalog
  const mockProducts: Product[] = [
    { id: 'p1', name: 'Velvet Sovereign Sofa', price: 8500, category: 'Furniture', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400' },
    { id: 'p2', name: 'Marble Coffee Table', price: 3200, category: 'Furniture', image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=400' },
    { id: 'p3', name: 'Aura Floor Lamp', price: 1200, category: 'Lighting', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=400' },
    { id: 'p4', name: 'Executive Walnut Desk', price: 5400, category: 'Furniture', image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=400' },
    { id: 'p5', name: 'Silk Accent Rug', price: 2800, category: 'Textiles', image: 'https://images.unsplash.com/photo-1575414003591-ece8d0416c7a?auto=format&fit=crop&q=80&w=400' },
    { id: 'p6', name: 'Pendant Glo Light', price: 950, category: 'Lighting', image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&q=80&w=400' },
  ];

  const handleOpenModal = (brand?: Brand) => {
    if (!isAdmin) return;
    if (brand) {
      setEditingBrand(brand);
      setFormData({
        name: brand.name,
        category: brand.category,
        floor: brand.floor,
        description: brand.description,
        logo: brand.logo
      });
    } else {
      setEditingBrand(null);
      setFormData({
        name: '',
        category: 'Furniture',
        floor: 'Ground Floor',
        description: '',
        logo: 'https://picsum.photos/seed/brand/100/100'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (editingBrand) {
      setBrands(prev => prev.map(b => b.id === editingBrand.id ? { ...b, ...formData } : b));
    } else {
      const newBrand: Brand = {
        id: `brand-${Math.random().toString(36).substr(2, 9)}`,
        ...formData
      };
      setBrands([...brands, newBrand]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (!isAdmin) return;
    if (window.confirm('Remove this brand from the mall catalog?')) {
      setBrands(prev => prev.filter(b => b.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-slate-900 serif">Our Partners</h1>
          <p className="text-slate-500 text-sm">Explore brands and their designer-exclusive catalogs.</p>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          {categories.map(cat => (
            <button key={cat} onClick={() => setFilter(cat)} className={`px-4 py-2 rounded-lg text-[11px] lg:text-sm font-bold transition-all uppercase tracking-widest ${filter === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:border-indigo-300'}`}>{cat}</button>
          ))}
          {isAdmin && (
            <button onClick={() => handleOpenModal()} className="px-6 py-2 bg-emerald-600 text-white rounded-lg font-bold shadow-lg hover:bg-emerald-700 transition-colors text-sm">+ Add Brand</button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
        {filteredBrands.map(brand => (
          <div key={brand.id} className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden group hover:border-indigo-500 transition-all shadow-sm hover:shadow-xl flex flex-col h-full">
            <div className="h-40 lg:h-48 bg-slate-100 relative group cursor-pointer overflow-hidden" onClick={() => setSelectedBrand(brand)}>
               <img src={`https://picsum.photos/seed/${brand.id}/600/400`} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={brand.name} />
               <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 lg:group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <span className="text-white font-bold text-sm">Explore Collection →</span>
               </div>
               {isAdmin && (
                 <div className="absolute top-4 right-4 flex gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity z-20">
                   <button onClick={(e) => { e.stopPropagation(); handleOpenModal(brand); }} className="p-2.5 bg-white/90 rounded-xl text-indigo-600 hover:bg-white shadow-sm transition-all"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg></button>
                 </div>
               )}
            </div>
            <div className="p-6 lg:p-8 flex-1 flex flex-col">
              <div className="flex items-center gap-4 mb-4 lg:mb-6">
                <div className="w-12 lg:w-16 h-12 lg:h-16 rounded-2xl bg-white border border-slate-100 p-2 shadow-sm flex items-center justify-center shrink-0">
                  <img src={brand.logo} className="w-full h-full object-contain rounded-lg" alt="" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-base lg:text-lg truncate">{brand.name}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-[8px] lg:text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-widest">{brand.category}</span>
                    <span className="text-[8px] lg:text-[10px] text-slate-400 font-bold uppercase tracking-widest">{brand.floor}</span>
                  </div>
                </div>
              </div>
              <p className="text-[13px] lg:text-sm text-slate-500 line-clamp-2 mb-6 lg:mb-8 flex-1 leading-relaxed">{brand.description}</p>
              <button onClick={() => setSelectedBrand(brand)} className="w-full py-4 bg-slate-50 text-indigo-600 font-bold rounded-2xl hover:bg-indigo-600 hover:text-white transition-all shadow-sm text-sm">View Collection</button>
            </div>
          </div>
        ))}
      </div>

      {/* Brand Catalog Detail Modal - Fixed for Mobile */}
      {selectedBrand && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/40 backdrop-blur-md p-2 lg:p-4 overflow-y-auto">
          <div className="bg-white rounded-[2rem] lg:rounded-[3rem] w-full max-w-5xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 my-4 lg:my-8">
            <div className="relative h-48 lg:h-64 bg-slate-900">
               <img src={`https://picsum.photos/seed/${selectedBrand.id}/1200/400`} className="w-full h-full object-cover opacity-60" alt="" />
               <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
               <button 
                  onClick={() => setSelectedBrand(null)} 
                  className="absolute top-4 lg:top-6 right-4 lg:right-6 w-10 lg:w-12 h-10 lg:h-12 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-sm transition-all z-20"
                >
                 <svg className="w-5 lg:w-6 h-5 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
               </button>
               
               <div className="absolute -bottom-10 lg:-bottom-12 left-4 lg:left-10 flex items-end gap-4 lg:gap-6 z-10">
                  <div className="w-24 lg:w-32 h-24 lg:h-32 bg-white rounded-[1.5rem] lg:rounded-[2rem] shadow-xl border-4 border-white flex items-center justify-center p-3 lg:p-4">
                    <img src={selectedBrand.logo} className="w-full h-full object-contain" alt="" />
                  </div>
                  <div className="pb-4 min-w-0">
                    <h2 className="text-xl lg:text-4xl font-bold text-slate-900 serif truncate">{selectedBrand.name}</h2>
                    <p className="text-indigo-600 font-bold uppercase tracking-widest text-[8px] lg:text-xs mt-1 truncate">{selectedBrand.floor} Partner</p>
                  </div>
               </div>
            </div>

            <div className="pt-16 lg:pt-20 px-4 lg:px-10 pb-8 lg:pb-12 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
               <div className="lg:col-span-1 space-y-6 lg:space-y-8">
                  <div className="bg-slate-50 p-6 lg:p-8 rounded-[1.5rem] lg:rounded-[2rem] border border-slate-100">
                     <h4 className="text-[10px] lg:text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">About the Brand</h4>
                     <p className="text-xs lg:text-sm text-slate-600 leading-relaxed italic">{selectedBrand.description}</p>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                     <div className="flex items-center gap-3 lg:gap-4 p-3 lg:p-4 bg-emerald-50 rounded-xl lg:rounded-2xl border border-emerald-100">
                        <div className="w-8 lg:w-10 h-8 lg:h-10 bg-emerald-500 text-white rounded-lg lg:rounded-xl flex items-center justify-center shrink-0"><svg className="w-5 lg:w-6 h-5 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg></div>
                        <div>
                           <p className="text-[10px] lg:text-xs font-bold text-emerald-800">Trade Discount</p>
                           <p className="text-[8px] lg:text-[10px] text-emerald-600">Up to 15%</p>
                        </div>
                     </div>
                  </div>
               </div>

               <div className="lg:col-span-2 space-y-6 lg:space-y-8">
                  <div className="flex items-center justify-between">
                     <h3 className="text-xl lg:text-2xl font-bold text-slate-900 serif">Catalog</h3>
                     <div className="flex gap-2">
                        <button className="px-3 lg:px-4 py-1.5 lg:py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[9px] lg:text-xs font-bold uppercase tracking-widest">New</button>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 lg:gap-6">
                    {mockProducts.filter(p => p.category === selectedBrand.category || selectedBrand.category === 'Furniture').map(product => (
                      <div key={product.id} className="group cursor-pointer">
                        <div className="aspect-square rounded-[1.5rem] lg:rounded-3xl overflow-hidden mb-3 relative bg-slate-100">
                           <img src={product.image} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="" />
                        </div>
                        <h4 className="font-bold text-slate-900 text-xs lg:text-base line-clamp-1">{product.name}</h4>
                        <div className="flex justify-between items-center mt-1">
                          <p className="text-[9px] lg:text-xs text-slate-400 uppercase tracking-widest">{product.category}</p>
                          <p className="text-xs lg:text-sm font-bold text-indigo-600">AED {product.price.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrandsView;
