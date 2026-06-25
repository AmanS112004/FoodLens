import React, { useState } from 'react';
import { useApp } from '../store/context';
import { Sparkles, Scale, Heart, ShieldAlert, Award, Bookmark, ArrowRight } from 'lucide-react';

const categories = [
  { name: 'All Products', key: 'all' },
  { name: '🔥 High Protein', key: 'High Protein' },
  { name: '⚠️ Fake Protein', key: 'Fake Protein' },
  { name: '✂️ Cutting Friendly', key: 'Cutting Friendly' },
  { name: '💪 Bulking', key: 'Bulking' },
  { name: '🪙 Budget Choice', key: 'Budget' },
  { name: '🧪 Ultra Processed', key: 'Ultra Processed' }
];

export default function SmartCategories({ onProductSelect }) {
  const { products, toggleSaveProduct, user } = useApp();
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter(p => p.categories?.includes(activeCategory));

  const getVerdictBadge = (verdict) => {
    switch (verdict) {
      case 'Excellent':
        return 'bg-brand-primary/10 text-brand-primary border-brand-primary/20';
      case 'Good':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Average':
      case 'Average - High Sugar':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      default:
        return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  return (
    <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-brand-primary/10">
      
      <div className="text-center max-w-3xl mx-auto mb-10">
        <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal mb-3">
          Smart Classifications
        </h2>
        <p className="text-sm text-brand-charcoal/70 font-medium">
          Filter our analyzed food indices based on active training target criteria or ingredient processing thresholds.
        </p>
      </div>

      {/* Category Pills Row */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`px-4 py-2 rounded-full text-xs font-extrabold border transition-all duration-200 ${
              activeCategory === cat.key
                ? 'bg-brand-primary text-white border-brand-primary shadow-soft'
                : 'bg-brand-cardBg border-brand-primary/10 hover:border-brand-primary/30 text-brand-charcoal/80'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Shelf Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <div
              key={p.id}
              className="premium-card p-5 flex flex-col justify-between bg-brand-cardBg/90 border-brand-primary/15 hover:border-brand-primary/35 shadow-card hover:shadow-hover transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-brand-primary/5 mb-3.5">
                  <span className="text-[9px] font-black text-brand-charcoal/40 uppercase tracking-wider">{p.brand}</span>
                  <div className="flex items-center gap-1.5">
                    {user && (
                      <button
                        onClick={() => toggleSaveProduct(p.id)}
                        className={`p-1.5 border rounded-lg transition-colors ${
                          user.savedProducts?.includes(p.id)
                            ? 'bg-brand-primary text-white border-brand-primary'
                            : 'bg-[#FFFEEF] border-brand-primary/15 text-brand-primary hover:bg-brand-primary/10'
                        }`}
                      >
                        <Bookmark className="w-3 h-3" />
                      </button>
                    )}
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${getVerdictBadge(p.verdict)}`}>
                      {p.verdict}
                    </span>
                  </div>
                </div>

                <div className="w-full h-32 rounded-lg overflow-hidden bg-brand-background/25 flex items-center justify-center p-2 mb-4">
                  <img src={p.image} alt={p.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                </div>

                <h4 className="text-xs font-bold text-brand-charcoal line-clamp-1 leading-snug">{p.name}</h4>
                
                <div className="flex items-center justify-between text-[10px] font-bold text-brand-charcoal/50 mt-1 pb-4 border-b border-brand-primary/5">
                  <span>Score: <span className="text-brand-primary font-black text-xs">{p.proteinScore}</span></span>
                  <span>Density: <span className="text-brand-charcoal font-black text-xs">{p.proteinDensity}%</span></span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 py-3 text-[10px] font-bold text-brand-charcoal/80 text-center">
                  <div className="p-1 bg-brand-background/30 rounded border border-brand-primary/5">
                    <span className="block text-[8px] font-extrabold text-brand-charcoal/40 uppercase">Protein</span>
                    {p.protein}g
                  </div>
                  <div className="p-1 bg-brand-background/30 rounded border border-brand-primary/5">
                    <span className="block text-[8px] font-extrabold text-brand-charcoal/40 uppercase">Carbs</span>
                    {p.carbs}g
                  </div>
                  <div className="p-1 bg-brand-background/30 rounded border border-brand-primary/5">
                    <span className="block text-[8px] font-extrabold text-brand-charcoal/40 uppercase">Calories</span>
                    {p.calories}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onProductSelect(p.id)}
                className="w-full mt-2 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white text-[10px] font-extrabold py-2 rounded-lg flex items-center justify-center gap-1 transition-all duration-200"
              >
                Inspect detailed analytics
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 premium-card max-w-md mx-auto">
          <ShieldAlert className="w-8 h-8 text-brand-primary/50 mx-auto mb-2" />
          <p className="text-xs font-bold text-brand-charcoal/65">No items found matching this category filter.</p>
        </div>
      )}

    </div>
  );
}
