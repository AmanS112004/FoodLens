import React, { useState } from 'react';
import { useApp } from '../store/context';
import { Eye, ShieldAlert, CheckCircle, Scale, ShoppingCart, Sparkles, ExternalLink } from 'lucide-react';

const mockStoreProducts = [
  {
    id: 'store-1',
    name: 'MuscleBlaze High Protein Muesli 1kg',
    price: '₹549',
    deliveryTime: '8 MINS',
    image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&q=80',
    originalId: 'prod-2', // maps to MB product
    proteinScore: 42,
    verdict: 'Average - High Sugar',
    warnings: ['Contains Maltodextrin', 'Liquid Glucose', '27g Carbs per serving']
  },
  {
    id: 'store-2',
    name: 'Amul High Protein Lassi 200ml',
    price: '₹25',
    deliveryTime: '8 MINS',
    image: 'https://images.unsplash.com/photo-1571115177098-24ec420951d5?w=400&q=80',
    originalId: 'prod-4', // maps to Amul lassi
    proteinScore: 89,
    verdict: 'Good Choice',
    warnings: ['Stevia sweetened', '0g added sugar', '15g Milk Protein']
  },
  {
    id: 'store-3',
    name: 'ON Gold Standard Whey 2 lbs',
    price: '₹3,499',
    deliveryTime: '8 MINS',
    image: 'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?w=400&q=80',
    originalId: 'prod-1', // ON whey
    proteinScore: 94,
    verdict: 'Excellent Choice',
    warnings: ['94/100 Purity index', 'No maltodextrin/fillers']
  }
];

export default function BrowserExtensionDemo() {
  const { setActiveTab } = useApp();
  const [hoveredProduct, setHoveredProduct] = useState(null);

  const getOverlayStyles = (score) => {
    if (score >= 85) return { border: 'border-[#4C9DB0]', badge: 'bg-[#4C9DB0] text-white', scoreText: 'text-[#4C9DB0]' };
    if (score >= 60) return { border: 'border-emerald-500', badge: 'bg-emerald-500 text-white', scoreText: 'text-emerald-500' };
    if (score >= 35) return { border: 'border-yellow-500', badge: 'bg-yellow-500 text-[#1C2526]', scoreText: 'text-yellow-600' };
    return { border: 'border-red-500', badge: 'bg-red-500 text-white', scoreText: 'text-red-500' };
  };

  return (
    <div className="py-16 bg-brand-secondary/20 border-b border-brand-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Text Instructions */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-brand-primary bg-brand-primary/10 border border-brand-primary/10 rounded-full">
              <Sparkles className="w-3 h-3" />
              CHROME & SAFARI EXTENSION
            </div>
            
            <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal">
              Instant Delivery Integration
            </h2>
            
            <p className="text-sm sm:text-base text-brand-charcoal/70 leading-relaxed font-medium">
              Don&apos;t wait until products arrive to inspect labels. Our browser utility overlays nutrition intelligence right onto e-commerce sites like Zepto, Blinkit, and Amazon.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-primary/15 flex items-center justify-center text-brand-primary text-xs font-bold mt-0.5">✓</div>
                <p className="text-xs font-bold text-brand-charcoal/80">Real-time overlay on mouse hover.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-primary/15 flex items-center justify-center text-brand-primary text-xs font-bold mt-0.5">✓</div>
                <p className="text-xs font-bold text-brand-charcoal/80">Bypasses front marketing buzzwords like &quot;Sugar-Free&quot; &amp; &quot;High Protein&quot;.</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-brand-primary/15 flex items-center justify-center text-brand-primary text-xs font-bold mt-0.5">✓</div>
                <p className="text-xs font-bold text-brand-charcoal/80">Direct compare links with alternative suggestions.</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('compare')}
              className="btn-primary py-3 px-6 text-xs uppercase tracking-wider font-extrabold flex items-center gap-2"
            >
              Test comparison deck
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive store mockup */}
          <div className="lg:col-span-7">
            <div className="w-full bg-white border border-brand-primary/15 rounded-2xl shadow-premium overflow-hidden">
              
              {/* Zepto/Blinkit Mock Header */}
              <div className="bg-[#5C0931]/5 border-b border-brand-primary/10 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3.5 h-3.5 rounded-full bg-yellow-400 animate-pulse" />
                  <span className="text-xs font-black tracking-wide text-purple-950 uppercase">ZEPTO / BLINKIT SIMULATOR</span>
                </div>
                <div className="text-[10px] font-extrabold text-[#5C0931] bg-[#5C0931]/10 px-2 py-0.5 rounded-full">
                  HOVER CARDS TO TRIGGER EXTENSION
                </div>
              </div>

              {/* Product Grid */}
              <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 relative">
                {mockStoreProducts.map((p) => (
                  <div
                    key={p.id}
                    onMouseEnter={() => setHoveredProduct(p.id)}
                    onMouseLeave={() => setHoveredProduct(null)}
                    className="relative flex flex-col justify-between bg-brand-cardBg/30 border border-brand-primary/10 rounded-xl p-4 cursor-pointer hover:border-brand-primary/30 transition-all duration-200"
                  >
                    
                    {/* Hover Extension Overlay */}
                    {hoveredProduct === p.id && (
                      <div className={`absolute -inset-1.5 z-25 bg-brand-cardBg border-2 ${getOverlayStyles(p.proteinScore).border} rounded-2xl shadow-hover p-4 flex flex-col justify-between animate-in fade-in duration-200`}>
                        <div>
                          <div className="flex items-center justify-between border-b border-brand-primary/10 pb-2 mb-2">
                            <span className="text-[9px] font-black text-brand-primary uppercase tracking-wider">PROTEINLENS OVERLAY</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${getOverlayStyles(p.proteinScore).badge}`}>
                              {p.verdict}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold text-brand-charcoal/70">Protein Score:</span>
                            <span className={`text-xl font-black ${getOverlayStyles(p.proteinScore).scoreText}`}>
                              {p.proteinScore}
                            </span>
                          </div>

                          <div className="space-y-1">
                            {p.warnings.map((w, idx) => (
                              <div key={idx} className="flex items-center gap-1.5 text-[9px] font-bold text-brand-charcoal/80">
                                <span className="w-1 h-1 rounded-full bg-brand-primary flex-shrink-0" />
                                <span className="truncate">{w}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveTab('compare');
                          }}
                          className="w-full mt-3 bg-brand-primary text-white text-[9px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 hover:bg-[#3d8c9e] transition-colors"
                        >
                          <Scale className="w-3 h-3" />
                          Compare alternatives
                        </button>
                      </div>
                    )}

                    {/* Standard store layout details */}
                    <div>
                      <div className="w-full aspect-square rounded-lg overflow-hidden bg-brand-background/25 border border-brand-primary/5 flex items-center justify-center p-2 mb-3">
                        <img src={p.image} alt={p.name} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                      </div>
                      <div className="text-[10px] font-bold text-green-700 bg-green-50 inline-block px-1.5 py-0.5 rounded mb-1">{p.deliveryTime}</div>
                      <h4 className="text-xs font-bold text-brand-charcoal line-clamp-2 leading-tight">{p.name}</h4>
                    </div>

                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-brand-primary/5">
                      <span className="text-xs font-extrabold text-brand-charcoal">{p.price}</span>
                      <button className="p-1.5 bg-green-700 hover:bg-green-800 text-white rounded-lg transition-colors flex items-center gap-1 text-[10px] font-black uppercase">
                        <ShoppingCart className="w-3 h-3" />
                        ADD
                      </button>
                    </div>

                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
