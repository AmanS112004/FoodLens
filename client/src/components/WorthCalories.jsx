import React, { useState } from 'react';
import { useApp } from '../store/context';
import { ArrowRight, Sparkles, Scale, Heart, ShieldAlert, Award } from 'lucide-react';

export default function WorthCalories() {
  const { products, setActiveTab } = useApp();
  const [selectedProduct, setSelectedProduct] = useState(products[1]?.id || ''); // MB Muesli default

  const currentProduct = products.find(p => p.id === selectedProduct) || products[0];
  
  // Find alternatives linked to product
  const alternativeProducts = products.filter(p => 
    currentProduct.alternatives?.includes(p.id) || p.proteinScore > currentProduct.proteinScore + 15
  ).slice(0, 2);

  return (
    <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-brand-primary/10">
      
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-brand-primary bg-brand-primary/10 border border-brand-primary/10 rounded-full mb-3">
          <Heart className="w-3.5 h-3.5" />
          WORTH THE CALORIES
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal mb-3">
          Healthy Substitute Finder
        </h2>
        <p className="text-sm text-brand-charcoal/70 font-medium font-sans">
          Verify if the calorie burden matches the protein return. Switch to whole-food alternatives and save empty sugars.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left selector */}
        <div className="lg:col-span-4 flex flex-col justify-between premium-card p-6 bg-brand-cardBg">
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-3">Currently Consuming</h4>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full p-2.5 text-xs bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none font-bold mb-6"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>

            <div className="space-y-4">
              <div className="flex h-32 rounded-xl overflow-hidden bg-brand-background/20 items-center justify-center p-3 border border-brand-primary/5">
                <img src={currentProduct.image} alt={currentProduct.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
              </div>

              <div>
                <h3 className="text-sm font-bold text-brand-charcoal">{currentProduct.name}</h3>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className={`text-[10px] font-bold badge-premium uppercase ${
                    currentProduct.proteinScore >= 80 ? 'bg-brand-primary/10 text-brand-primary border-brand-primary/20' : 'bg-red-50 text-red-600 border-red-200'
                  }`}>
                    Score: {currentProduct.proteinScore}
                  </span>
                  <span className="text-[10px] text-brand-charcoal/50 font-bold">{currentProduct.calories} Calories</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-brand-primary/5 text-[11px] font-bold text-brand-charcoal/60 leading-relaxed flex gap-2">
            <ShieldAlert className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            This product carries {currentProduct.carbs}g Carbs per serving. Protein yield is only {currentProduct.proteinDensity}%.
          </div>
        </div>

        {/* Alternatives mapping */}
        <div className="lg:col-span-8 space-y-4">
          <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-brand-primary" />
            Recommended clean alternatives
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {alternativeProducts.map(alt => {
              const calorieSavings = Math.max(0, currentProduct.calories - alt.calories);
              const sugarSavings = Math.max(0, (currentProduct.addedSugars || 0) - (alt.addedSugars || 0));

              return (
                <div key={alt.id} className="premium-card p-6 bg-[#FFFEEF] flex flex-col justify-between border-brand-primary/15 hover:border-brand-primary/30 transition-all duration-300">
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-brand-primary/5 mb-3.5">
                      <span className="text-[9px] font-black text-brand-primary uppercase tracking-wider">UPGRADE CHOICE</span>
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                        <Award className="w-3.5 h-3.5" />
                        Score: {alt.proteinScore}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-brand-charcoal leading-tight line-clamp-1">{alt.name}</h4>
                    <p className="text-[10px] font-semibold text-brand-charcoal/50 mt-0.5">{alt.brand}</p>

                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <div className="p-2.5 bg-brand-background/45 rounded-lg border border-brand-primary/5">
                        <span className="block text-[9px] font-extrabold text-brand-charcoal/40 uppercase">Saved Calories</span>
                        <span className="text-sm font-black text-brand-charcoal">{calorieSavings} kcal</span>
                      </div>
                      <div className="p-2.5 bg-brand-background/45 rounded-lg border border-brand-primary/5">
                        <span className="block text-[9px] font-extrabold text-brand-charcoal/40 uppercase">Sugar Deficit</span>
                        <span className="text-sm font-black text-brand-charcoal">{sugarSavings}g less</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-brand-primary/5 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-brand-charcoal/60">Yield: {alt.proteinDensity}% protein</span>
                    <button 
                      onClick={() => setActiveTab('compare')}
                      className="text-[10px] font-extrabold text-brand-primary flex items-center gap-1 hover:underline"
                    >
                      Compare side-by-side
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
