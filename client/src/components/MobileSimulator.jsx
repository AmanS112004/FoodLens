import React, { useState } from 'react';
import { Smartphone, Share2, Download, Check, Sparkles, Send, ShieldAlert, Cpu } from 'lucide-react';

export default function MobileSimulator() {
  const [mobileState, setMobileState] = useState('idle'); // idle, sharing, scanned
  const [loadingText, setLoadingText] = useState('');

  const triggerMobileScan = async () => {
    setMobileState('sharing');
    const logs = [
      'Detecting screenshot dimensions...',
      'Extracting nutritional elements...',
      'Calculating true protein density...',
      'Matching sweeteners & additives...',
      'Rendering overlay analysis report...'
    ];

    for (let i = 0; i < logs.length; i++) {
      setLoadingText(logs[i]);
      await new Promise(resolve => setTimeout(resolve, 400));
    }

    setMobileState('scanned');
  };

  return (
    <div className="py-16 bg-[#FFFEEF] border-b border-brand-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* PWA Information Details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-brand-primary bg-brand-primary/10 border border-brand-primary/10 rounded-full">
              <Download className="w-3.5 h-3.5" />
              NATIVE PROGRESSIVE WEB APP (PWA)
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-brand-charcoal">
              ProteinLens on the Go
            </h2>

            <p className="text-sm sm:text-base text-brand-charcoal/70 leading-relaxed font-medium">
              Install ProteinLens directly onto your mobile home screen. Zero App Store downloads required. Built using modern service workers to work offline in supermarket aisles.
            </p>

            {/* PWA Features list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-brand-background/40 border border-brand-primary/10 rounded-xl space-y-1.5">
                <h4 className="text-xs font-black uppercase text-brand-primary">Offline Purity Cache</h4>
                <p className="text-[11px] font-bold text-brand-charcoal/65 leading-relaxed">Instantly checks previously scanned products without an active internet connection.</p>
              </div>

              <div className="p-4 bg-brand-background/40 border border-brand-primary/10 rounded-xl space-y-1.5">
                <h4 className="text-xs font-black uppercase text-brand-primary">Share Sheet Hook</h4>
                <p className="text-[11px] font-bold text-brand-charcoal/65 leading-relaxed">Direct integration: click Share on any web grocery store and send screenshots directly to ProteinLens.</p>
              </div>
            </div>

            {/* Instructions */}
            <div className="space-y-3.5 pt-2">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-primary/15 flex items-center justify-center text-brand-primary text-xs font-bold">1</div>
                <p className="text-xs font-bold text-brand-charcoal/80">iOS: Tap <span className="font-extrabold text-brand-primary">Share</span> → <span className="font-extrabold text-brand-primary">Add to Home Screen</span>.</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-brand-primary/15 flex items-center justify-center text-brand-primary text-xs font-bold">2</div>
                <p className="text-xs font-bold text-brand-charcoal/80">Android: Open in Chrome → Tap the banner to install.</p>
              </div>
            </div>
          </div>

          {/* Interactive smartphone shell */}
          <div className="lg:col-span-6 flex justify-center">
            
            {/* Phone Device Mockup */}
            <div className="relative w-64 h-[460px] rounded-[36px] border-[8px] border-brand-charcoal bg-brand-background shadow-premium overflow-hidden select-none flex flex-col justify-between">
              
              {/* Camera Notch */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-brand-charcoal rounded-full z-30 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
              </div>

              {/* Mobile Web screen */}
              <div className="flex-1 pt-8 px-4 flex flex-col justify-between h-full relative">
                
                {mobileState === 'idle' && (
                  <div className="flex flex-col justify-between h-full py-4 text-center">
                    <div className="space-y-4">
                      <div className="w-12 h-12 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary mx-auto shadow-soft">
                        <Share2 className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-bold text-brand-charcoal">Screenshot Share Demo</h4>
                      <p className="text-[10px] font-semibold text-brand-charcoal/60 leading-relaxed max-w-[180px] mx-auto">
                        Simulate sharing a screenshot of a delivery app product card to ProteinLens.
                      </p>
                    </div>

                    <button
                      onClick={triggerMobileScan}
                      className="w-full btn-primary py-2.5 text-[10px] uppercase font-extrabold tracking-wider"
                    >
                      Share screenshot
                      <Send className="w-3 h-3" />
                    </button>
                  </div>
                )}

                {mobileState === 'sharing' && (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-4 animate-pulse">
                    <div className="w-10 h-10 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
                    <h5 className="text-[11px] font-bold text-brand-charcoal">Mobile Processing</h5>
                    <p className="text-[9px] font-bold text-brand-primary bg-brand-primary/10 px-2.5 py-1.5 rounded-lg max-w-[180px]">
                      {loadingText}
                    </p>
                  </div>
                )}

                {mobileState === 'scanned' && (
                  <div className="flex flex-col justify-between h-full py-4">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-brand-primary/10 pb-2">
                        <span className="text-[8px] font-extrabold text-brand-charcoal/50">MOBILE OVERLAY</span>
                        <span className="text-[9px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">VERDICT: AVOID</span>
                      </div>

                      <h4 className="text-xs font-black text-brand-charcoal leading-tight">MuscleBlaze High Protein Muesli</h4>
                      
                      <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-bold">
                        <div className="bg-[#FFFEEF] p-2 border border-brand-primary/5 rounded-lg">
                          <span className="block text-[8px] font-extrabold text-brand-charcoal/40 uppercase">Protein Score</span>
                          <span className="text-sm font-black text-brand-primary">42</span>
                        </div>
                        <div className="bg-[#FFFEEF] p-2 border border-brand-primary/5 rounded-lg">
                          <span className="block text-[8px] font-extrabold text-brand-charcoal/40 uppercase">Carbs</span>
                          <span className="text-sm font-black text-brand-charcoal">27g</span>
                        </div>
                      </div>

                      <div className="p-2.5 bg-red-50 border border-red-150 text-[9px] font-bold text-red-800 rounded-lg leading-relaxed flex gap-1">
                        <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                        <div>
                          Contains Maltodextrin and glucose syrup. Only 20% of calories are protein.
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setMobileState('idle')}
                      className="w-full btn-secondary py-2 text-[9px] font-black uppercase"
                    >
                      Reset Sim
                    </button>
                  </div>
                )}

              </div>

              {/* iOS Home Indicator Bar */}
              <div className="w-24 h-1 bg-brand-charcoal rounded-full mx-auto mb-2" />
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
