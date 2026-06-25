import React, { useState } from 'react';
import { useApp } from '../store/context';
import { Cpu, ShieldAlert, Sparkles, AlertCircle, Info, Beaker } from 'lucide-react';

export default function IngredientIntelligence() {
  const { products } = useApp();
  const [selectedId, setSelectedId] = useState(products[1]?.id || ''); // MB muesli default

  const product = products.find(p => p.id === selectedId) || products[0];

  const highlightIngredients = () => {
    if (!product || !product.ingredientsText) return null;
    
    const ingredients = product.ingredientsText.split(/,\s*/);
    
    return ingredients.map((ing, idx) => {
      const lower = ing.toLowerCase();
      
      let type = 'standard';
      let info = '';

      if (lower.includes('whey protein isolate') || lower.includes('whey isolate') || lower.includes('concentrated milk protein') || lower.includes('milk solids')) {
        type = 'protein';
        info = 'High bioavailability amino acid source.';
      } else if (lower.includes('maltodextrin') || lower.includes('liquid glucose') || lower.includes('starch') || lower.includes('dextrose')) {
        type = 'filler';
        info = 'Cheap starch filler used to bind powders and bulk up calories.';
      } else if (lower.includes('sucralose') || lower.includes('acesulfame') || lower.includes('aspartame') || lower.includes('stevia')) {
        type = 'sweetener';
        info = 'Non-caloric sweetener. Safe, but highly processed.';
      } else if (lower.includes('sugar') || lower.includes('syrup') || lower.includes('glucose') || lower.includes('honey')) {
        type = 'sugar';
        info = 'Added calorie sugar. Spikes glycemic index and reduces protein efficiency.';
      } else if (lower.includes('palm') || lower.includes('hydrogenated')) {
        type = 'fat';
        info = 'Highly processed industrial fats used for texture and shell life.';
      }

      return {
        text: ing,
        type,
        info
      };
    });
  };

  const ingredientAnalysis = highlightIngredients();

  const getIngStyles = (type) => {
    switch (type) {
      case 'protein':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100';
      case 'filler':
        return 'bg-red-50 text-red-800 border-red-200 hover:bg-red-100';
      case 'sugar':
        return 'bg-orange-50 text-orange-800 border-orange-200 hover:bg-orange-100';
      case 'sweetener':
        return 'bg-yellow-50 text-yellow-800 border-yellow-200 hover:bg-yellow-100';
      case 'fat':
        return 'bg-purple-50 text-purple-800 border-purple-200 hover:bg-purple-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100';
    }
  };

  return (
    <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-brand-primary/10">
      
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-brand-primary bg-brand-primary/10 border border-brand-primary/10 rounded-full mb-3">
          <Beaker className="w-3.5 h-3.5" />
          INGREDIENT INTELLIGENCE
        </div>
        <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal mb-3">
          Deep Chemical Inspection
        </h2>
        <p className="text-sm text-brand-charcoal/70 font-medium font-sans">
          Review the specific elements hidden within standard recipe panels. Hover over ingredients to trace what they do.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Selector & Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="premium-card p-6 bg-brand-cardBg">
            <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-2">Select Product to Inspect</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full p-2.5 text-xs bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none font-bold"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          {product && (
            <div className="premium-card p-6 bg-[#FFFEEF] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black text-brand-charcoal/50 uppercase">PROCESSING STATUS</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  product.processingLevel === 'Minimal' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {product.processingLevel}
                </span>
              </div>

              <div>
                <h4 className="text-xs font-bold text-brand-charcoal mb-1">Source Purity Diagnosis</h4>
                <p className="text-[11px] font-semibold text-brand-charcoal/70 leading-relaxed">
                  {product.sourceQuality}
                </p>
              </div>

              <div className="pt-2 border-t border-brand-primary/5">
                <h4 className="text-xs font-bold text-brand-charcoal mb-1">Additive Breakdown</h4>
                <p className="text-[11px] font-semibold text-brand-charcoal/70 leading-relaxed">
                  {product.ingredientQuality}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Highlighted Ingredients Label */}
        <div className="lg:col-span-7">
          <div className="premium-card p-6">
            <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-4 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-brand-primary" />
              INGREDIENT CLASSIFICATION CHIPS
            </h4>

            {ingredientAnalysis ? (
              <div className="flex flex-wrap gap-2">
                {ingredientAnalysis.map((ing, idx) => (
                  <div
                    key={idx}
                    title={ing.info}
                    className={`px-3 py-1.5 text-xs font-bold border rounded-lg cursor-help transition-all duration-150 flex items-center gap-1.5 ${getIngStyles(ing.type)}`}
                  >
                    <span>{ing.text}</span>
                    {ing.info && <Info className="w-3 h-3 opacity-60" />}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-brand-charcoal/50 font-bold">No ingredients details provided.</p>
            )}

            {/* Color Legend keys */}
            <div className="mt-8 pt-6 border-t border-brand-primary/10 grid grid-cols-2 sm:grid-cols-5 gap-3 text-[10px] font-black uppercase tracking-wide">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-emerald-500 border border-emerald-600" />
                <span>Pristine Protein</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-red-500 border border-red-600" />
                <span>Powder Fillers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-orange-500 border border-orange-600" />
                <span>Added sugars</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-yellow-400 border border-yellow-500" />
                <span>Sweeteners</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded bg-purple-500 border border-purple-600" />
                <span>Processed fats</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
