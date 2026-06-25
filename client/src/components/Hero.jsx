import React from 'react';
import { useApp } from '../store/context';
import { ShieldAlert, ArrowRight, Activity, Sparkles, AlertCircle, ArrowLeft } from 'lucide-react';

export default function Hero({ onAnalyzeClick }) {
  const { setActiveTab, scanState, triggerReset } = useApp();

  if (scanState === 'result') {
    return (
      <div className="bg-brand-cardBg border-b border-brand-primary/10 py-4 px-6 md:px-8 select-none flex items-center justify-between h-[80px] animate-in fade-in duration-300">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded bg-brand-primary text-white text-base font-bold shadow-soft">
            P
          </div>
          <span className="font-extrabold text-lg text-brand-charcoal">
            Protein<span className="text-brand-primary">Lens</span>
          </span>
        </div>
        <button 
          onClick={triggerReset}
          className="flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-primary/80 transition-colors focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          Scan another product
        </button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden py-6 md:py-8 lg:py-10 border-b border-brand-primary/10">
      
      {/* Handcrafted animated background network grid */}
      <div className="absolute inset-0 z-0 opacity-40 pointer-events-none">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#4C9DB0" strokeWidth="0.5" strokeOpacity="0.12" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Subtle floating nodes representing nutrition components */}
          <circle cx="10%" cy="20%" r="4" fill="#4C9DB0" opacity="0.3" className="animate-pulse" />
          <circle cx="85%" cy="30%" r="6" fill="#FFEBAF" opacity="0.5" />
          <circle cx="75%" cy="75%" r="5" fill="#4C9DB0" opacity="0.2" />
          <circle cx="20%" cy="80%" r="3.5" fill="#FFEBAF" opacity="0.4" />
        </svg>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-brand-primary bg-brand-primary/10 border border-brand-primary/10 rounded-full select-none">
          <Sparkles className="w-3 h-3" />
          LABEL SCAN ANALYSIS
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-brand-charcoal leading-none select-none">
          Stop trusting <span className="text-brand-primary">protein labels.</span>
        </h1>

        <p className="max-w-xl mx-auto text-sm sm:text-base text-brand-charcoal/75 leading-relaxed font-medium">
          Instantly scan, verify, and confirm whether a product is actually worth eating. Skip the marketing and unlock raw ingredient intelligence.
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
          <button
            onClick={onAnalyzeClick}
            className="btn-primary py-2.5 px-6 text-xs font-extrabold uppercase tracking-wider"
          >
            Analyze Label
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveTab('compare')}
            className="btn-secondary py-2.5 px-6 text-xs font-extrabold uppercase tracking-wider"
          >
            Compare Products
          </button>
        </div>

        <div className="flex items-center justify-center gap-5 text-[10px] font-extrabold uppercase tracking-wider text-brand-charcoal/50 pt-2 select-none">
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
            OCR Scanner
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
            Filler Detection
          </div>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
            Price Efficiency Index
          </div>
        </div>
      </div>
    </div>
  );
}
