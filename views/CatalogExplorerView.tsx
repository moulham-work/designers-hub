import React, { useState, useMemo } from 'react';
import { MOCK_BRANDS } from '../constants';
import { Project, ProjectItem } from '../types';

interface Product {
  id: string;
  name: string;
  brandId: string;
  brandName: string;
  price: number;
  category: string;
  image: string;
  isNew?: boolean;
}

interface CatalogExplorerViewProps {
  projects: Project[];
  onAddToProject: (projectId: string, item: ProjectItem) => void;
}

const CatalogExplorerView: React.FC<CatalogExplorerViewProps> = ({ projects, onAddToProject }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  const categories = ['All', 'Furniture', 'Lighting', 'Textiles', 'Decor'];
  
  const allProducts: Product[] = useMemo(() => [
    { id: 'p1', name: 'Velvet Sovereign Sofa', brandId: 'b1', brandName: 'LuxWood Interiors', price: 8500, category: 'Furniture', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400', isNew: true },
    { id: 'p2', name: 'Marble Coffee Table', brandId: 'b1', brandName: 'LuxWood Interiors', price: 3200, category: 'Furniture', image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=400' },
    { id: 'p3', name: 'Aura Floor Lamp', brandId: 'b3', brandName: 'Nordic Glow', price: 1200, category: 'Lighting', image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=400' },
    { id: 'p4', name: 'Executive Walnut Desk', brandId: 'b1', brandName: 'LuxWood Interiors', price: 5400, category: 'Furniture', image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=400' },
    { id: 'p5', name: 'Silk Accent Rug', brandId: 'b2', brandName: 'Silk & Stone', price: 2800, category: 'Textiles', image: 'https://images.unsplash.com/photo-1575414003591-ece8d0416c7a?auto=format&fit=crop&q=80&w=400', isNew: true },
    { id: 'p6', name: 'Pendant Glo Light', brandId: 'b3', brandName: 'Nordic Glow', price: 950, category: 'Lighting', image: 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&q=80&w=400' },
    { id: 'p7', name: 'Oak Sideboard', brandId: 'b1', brandName: 'LuxWood Interiors', price: 4100, category: 'Furniture', image: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&q=80&w=400' },
    { id: 'p8', name: 'Crystal Chandelier', brandId: 'b3', brandName: 'Nordic Glow', price: 7200, category: 'Lighting', image: 'https://images.unsplash.com/photo-1520699049698-acd2fccb8cc8?auto=format&fit=crop&q=80&w=400' },
  ], []);

  const filteredProducts = allProducts.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBrand = selectedBrand === 'All' || p.brandId === selectedBrand;
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesBrand && matchesCategory;
  });

  const handleSelectProject = (projectId: string) => {
    if (selectedProduct) {
      onAddToProject(projectId, {
        id: selectedProduct.id,
        name: selectedProduct.name,
        brandName: selectedProduct.brandName,
        price: selectedProduct.price,
        image: selectedProduct.image
      });
      setIsProjectModalOpen(false);
      setSelectedProduct(null);
      alert(`${selectedProduct.name} added to your project!`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <section>
        <h1 className="text-3xl font-bold text-slate-900 serif">Mall Collection Explorer</h1>
        <p className="text-slate-500 mt-2">Discover pieces from all premium boutiques in one place.</p>
      </section>

      {/* Search & Filter Bar */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-col lg:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <input 
            type="text" 
            placeholder="Search products by name..." 
            className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <svg className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <select 
            className="px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none flex-1 lg:flex-none lg:w-48"
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
          >
            <option value="All">All Boutiques</option>
            {MOCK_BRANDS.map(b => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>

          <select 
            className="px-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none flex-1 lg:flex-none lg:w-40"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map(product => (
          <div 
            key={product.id} 
            onClick={() => setSelectedProduct(product)}
            className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden group shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col relative"
          >
            <div className="h-56 relative overflow-hidden">
              <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={product.name} />
              {product.isNew && (
                <div className="absolute top-4 left-4 bg-indigo-600 text-white text-[9px] font-black px-3 py-1.5 rounded-full shadow-lg z-10 uppercase tracking-widest">
                  New Arrival
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                <span className="text-white font-bold text-xs">View Details →</span>
              </div>
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 px-2 py-0.5 rounded-full">
                  {product.category}
                </span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                  {product.brandName}
                </span>
              </div>
              <h4 className="font-bold text-slate-900 mb-2 line-clamp-1">{product.name}</h4>
              <div className="mt-auto flex items-center justify-between border-t border-slate-50 pt-4">
                <p className="text-sm font-black text-slate-900">AED {product.price.toLocaleString()}</p>
                <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-all border border-slate-100">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredProducts.length === 0 && (
          <div className="col-span-full py-32 text-center bg-white border-2 border-dashed border-slate-100 rounded-[3rem]">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 serif">No pieces match your search</h3>
            <p className="text-slate-400 text-sm mt-2">Try adjusting your filters or search keywords.</p>
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl shadow-2xl overflow-hidden animate-in zoom-in duration-300 my-8">
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="h-[400px] md:h-full relative">
                <img src={selectedProduct.image} className="w-full h-full object-cover" alt="" />
                <button 
                  onClick={() => setSelectedProduct(null)} 
                  className="absolute top-6 left-6 w-12 h-12 bg-white text-slate-400 rounded-full flex items-center justify-center shadow-xl md:hidden"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="p-10 flex flex-col">
                <div className="hidden md:flex justify-end mb-4">
                  <button onClick={() => setSelectedProduct(null)} className="p-2 text-slate-300 hover:text-slate-600 transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-bold rounded-full uppercase tracking-widest">{selectedProduct.category}</span>
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">{selectedProduct.brandName}</span>
                  </div>
                  
                  <h2 className="text-3xl font-bold text-slate-900 serif mb-4">{selectedProduct.name}</h2>
                  
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 mb-8">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Professional Trade Price</p>
                    <p className="text-2xl font-black text-indigo-600">AED {selectedProduct.price.toLocaleString()}</p>
                    <p className="text-[10px] text-indigo-400 mt-2 font-bold uppercase tracking-tighter">* Includes exclusive designer markup protection</p>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest mb-3">Description</h4>
                      <p className="text-sm text-slate-500 leading-relaxed">
                        Exquisite craftsmanship from {selectedProduct.brandName}. This piece is part of our designer-exclusive collection, curated specifically for premium interior projects.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                          <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Lead Time</p>
                          <p className="text-xs font-bold text-slate-700">2-3 Weeks</p>
                       </div>
                       <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                          <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Availability</p>
                          <p className="text-xs font-bold text-emerald-600">In Stock (Mall Warehouse)</p>
                       </div>
                    </div>
                  </div>
                </div>

                <div className="mt-10 flex flex-col gap-3">
                  <button 
                    onClick={() => setIsProjectModalOpen(true)}
                    className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
                  >
                    Add to Project
                  </button>
                  <button className="w-full py-4 bg-white text-slate-600 border border-slate-200 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
                    Chat with Boutique
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Project Selection Modal */}
      {isProjectModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-xl font-bold text-slate-900 serif">Select Project</h3>
              <button onClick={() => setIsProjectModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-8 space-y-4">
              <p className="text-sm text-slate-500 mb-4">Which project would you like to add <span className="font-bold text-slate-900">{selectedProduct?.name}</span> to?</p>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                {projects.map(project => (
                  <button 
                    key={project.id}
                    onClick={() => handleSelectProject(project.id)}
                    className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-indigo-50 border border-slate-100 hover:border-indigo-200 rounded-2xl transition-all group"
                  >
                    <div className="text-left">
                      <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{project.name}</p>
                      <p className="text-[10px] text-slate-400 uppercase tracking-widest">{project.clientName}</p>
                    </div>
                    <svg className="w-5 h-5 text-slate-300 group-hover:text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  </button>
                ))}
              </div>
              <button onClick={() => setIsProjectModalOpen(false)} className="w-full py-4 text-slate-400 font-bold hover:text-slate-600 transition-all">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogExplorerView;