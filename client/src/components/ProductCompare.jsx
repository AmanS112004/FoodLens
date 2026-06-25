import React, { useState } from 'react';
import { useApp } from '../store/context';
import { Scale, Sparkles, AlertCircle, Check, ArrowRight, ShieldCheck } from 'lucide-react';

export default function ProductCompare() {
  const { products } = useApp();
  const [prodAId, setProdAId] = useState(products[0]?.id || '');
  const [prodBId, setProdBId] = useState(products[1]?.id || '');

  const prodA = products.find(p => p.id === prodAId);
  const prodB = products.find(p => p.id === prodBId);

  const getWinner = () => {
    if (!prodA || !prodB) return null;
    if (prodA.proteinScore > prodB.proteinScore) return { winner: prodA, loser: prodB, diff: prodA.proteinScore - prodB.proteinScore };
    if (prodB.proteinScore > prodA.proteinScore) return { winner: prodB, loser: prodA, diff: prodB.proteinScore - prodA.proteinScore };
    return { tie: true };
  };

  const winInfo = getWinner();

  return (
    <div className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div className="text-center max-w-3xl mx-auto mb-12">
        <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal mb-3 flex items-center justify-center gap-2">
          <Scale className="w-8 h-8 text-brand-primary" />
          Product Comparison Engine
        </h2>
        <p className="text-sm text-brand-charcoal/70 font-medium">
          Select any two products from our verified protein index to stack their true credentials side-by-side.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Selector Grid */}
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Product A Select */}
            <div className="premium-card p-4 bg-brand-cardBg">
              <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-2">Product A</label>
              <select
                value={prodAId}
                onChange={(e) => setProdAId(e.target.value)}
                className="w-full p-2.5 text-xs bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none font-bold"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.brand})</option>
                ))}
              </select>
            </div>

            {/* Product B Select */}
            <div className="premium-card p-4 bg-brand-cardBg">
              <label className="block text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 mb-2">Product B</label>
              <select
                value={prodBId}
                onChange={(e) => setProdBId(e.target.value)}
                className="w-full p-2.5 text-xs bg-[#FFFEEF] border border-brand-primary/10 rounded-xl focus:border-brand-primary focus:outline-none font-bold"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.brand})</option>
                ))}
              </select>
            </div>

          </div>

          {/* Comparison Table */}
          {prodA && prodB && (
            <div className="premium-card p-6 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-brand-primary/10 text-brand-charcoal/50 font-black uppercase tracking-wider">
                      <th className="py-3 pr-4">Metrics Comparison</th>
                      <th className="py-3 px-4 bg-brand-primary/5 text-brand-charcoal font-bold rounded-t-xl">{prodA.name}</th>
                      <th className="py-3 px-4 text-brand-charcoal font-bold">{prodB.name}</th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-brand-primary/5 font-semibold text-brand-charcoal/90">
                    
                    {/* Protein Score */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Protein Score</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 font-extrabold text-brand-primary text-sm">{prodA.proteinScore} / 100</td>
                      <td className="py-3.5 px-4 font-extrabold text-sm">{prodB.proteinScore} / 100</td>
                    </tr>

                    {/* Calories */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Calories per Serving</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5">{prodA.calories} kcal</td>
                      <td className="py-3.5 px-4">{prodB.calories} kcal</td>
                    </tr>

                    {/* Protein content */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Protein Weight</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5">{prodA.protein}g</td>
                      <td className="py-3.5 px-4">{prodB.protein}g</td>
                    </tr>

                    {/* Protein density */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Protein Density (Yield)</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 font-bold text-brand-primary">{prodA.proteinDensity}%</td>
                      <td className="py-3.5 px-4 font-bold">{prodB.proteinDensity}%</td>
                    </tr>

                    {/* Carbs & sugar */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Added Sugars</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 text-brand-charcoal">{prodA.addedSugars || 0}g</td>
                      <td className="py-3.5 px-4 text-brand-charcoal">{prodB.addedSugars || 0}g</td>
                    </tr>

                    {/* Cost efficiency */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Cost per g Protein</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 font-bold">₹{(prodA.costPerProtein * 80).toFixed(1)}</td>
                      <td className="py-3.5 px-4 font-bold">₹{(prodB.costPerProtein * 80).toFixed(1)}</td>
                    </tr>

                    {/* Processing */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Processing Index</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 text-brand-charcoal">{prodA.processingLevel}</td>
                      <td className="py-3.5 px-4 text-brand-charcoal">{prodB.processingLevel}</td>
                    </tr>

                    {/* Primary source */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Primary Source</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 text-[10px] leading-relaxed font-bold text-brand-charcoal/80 max-w-xs">{prodA.sourceQuality}</td>
                      <td className="py-3.5 px-4 text-[10px] leading-relaxed font-bold text-brand-charcoal/80 max-w-xs">{prodB.sourceQuality}</td>
                    </tr>

                    {/* Fillers check */}
                    <tr>
                      <td className="py-3.5 pr-4 font-bold text-brand-charcoal/60">Fillers / Starch</td>
                      <td className="py-3.5 px-4 bg-brand-primary/5 text-[10px] text-red-600 font-bold max-w-xs">
                        {prodA.fillers?.length > 0 ? prodA.fillers.join(', ') : 'None detected'}
                      </td>
                      <td className="py-3.5 px-4 text-[10px] text-red-600 font-bold max-w-xs">
                        {prodB.fillers?.length > 0 ? prodB.fillers.join(', ') : 'None detected'}
                      </td>
                    </tr>

                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Winner explanation Card */}
        <div className="lg:col-span-4">
          {prodA && prodB && winInfo && (
            <div className="premium-card p-6 bg-[#FFFEEF] border-brand-primary/25 shadow-premium">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-brand-primary" />
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70">Winner Readout</h4>
              </div>

              {winInfo.tie ? (
                <div className="text-center py-6">
                  <p className="text-sm font-bold text-brand-charcoal">Both products share an identical Protein Score!</p>
                  <p className="text-xs text-brand-charcoal/60 mt-1">Review the specific processing level and cost parameters in the table to guide your choice.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-[#4C9DB0]/15 border border-[#4C9DB0]/20 rounded-xl">
                    <span className="text-[10px] font-black text-brand-primary uppercase tracking-wider">PROTEINLENS SELECTION</span>
                    <h3 className="text-sm font-bold text-brand-charcoal leading-tight mt-1">{winInfo.winner.name}</h3>
                    <p className="text-[10px] font-semibold text-brand-charcoal/50 mt-0.5">{winInfo.winner.brand}</p>
                    
                    <div className="flex items-center gap-1.5 mt-3 text-brand-primary font-black text-xs">
                      <ShieldCheck className="w-4 h-4" />
                      Wins by {winInfo.diff} points
                    </div>
                  </div>

                  <div className="space-y-3.5 pt-2 text-xs text-brand-charcoal/80">
                    <div className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-brand-primary flex-shrink-0 mt-0.5" />
                      <p className="font-semibold leading-relaxed">
                        <strong className="text-brand-charcoal font-bold">Caloric Efficiency:</strong> {winInfo.winner.name} delivers {winInfo.winner.proteinDensity}% protein density versus {winInfo.loser.proteinDensity}% for {winInfo.loser.name}.
                      </p>
                    </div>
                    
                    {winInfo.loser.fillers?.length > 0 && (
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <p className="font-semibold leading-relaxed text-brand-charcoal/80">
                          {winInfo.loser.name} is penalized for cheap starch additives ({winInfo.loser.fillers.join(', ')}).
                        </p>
                      </div>
                    )}

                    <div className="pt-2">
                      <h5 className="text-[10px] font-black uppercase text-brand-charcoal/50 mb-1">Detailed comparison analysis</h5>
                      <p className="text-[11px] font-semibold text-brand-charcoal/70 leading-relaxed bg-brand-background/30 p-2.5 rounded-lg border border-brand-primary/5">
                        {winInfo.winner.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
