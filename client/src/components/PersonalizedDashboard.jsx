import React, { useState } from 'react';
import { useApp } from '../store/context';
import AnalyticsDashboard from './AnalyticsDashboard';
import { Bookmark, History, Calendar, Trash2, ArrowRight, ShieldCheck, User } from 'lucide-react';

export default function PersonalizedDashboard({ onProductSelect }) {
  const { user, scans, products, toggleSaveProduct } = useApp();

  // Find actual bookmarked product details
  const savedItems = products.filter(p => user?.savedProducts?.includes(p.id));

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-brand-primary/10 mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-brand-charcoal">
            Welcome back, <span className="text-brand-primary">{user?.name || 'Guest Lifter'}</span>
          </h2>
          <p className="text-xs text-brand-charcoal/60 mt-0.5">
            {user ? 'Your custom macros and verified scans history ledger.' : 'Sandbox Guest mode. Login to sync data across devices.'}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-brand-charcoal/70 bg-[#FFFEEF] border border-brand-primary/10 px-3 py-1.5 rounded-xl">
          <Calendar className="w-4 h-4 text-brand-primary" />
          <span>Session: {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      {/* Analytics dashboard charts sub-section */}
      <div className="mb-10">
        <h3 className="text-xs font-black uppercase tracking-wider text-brand-charcoal/50 mb-4">WEEKLY INTELLIGENCE REPORT</h3>
        <AnalyticsDashboard />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Bookmarked / Saved products grid */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-brand-charcoal/50 flex items-center gap-1.5">
            <Bookmark className="w-4 h-4 text-brand-primary" />
            Bookmarked Products ({savedItems.length})
          </h3>

          {savedItems.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedItems.map(p => (
                <div key={p.id} className="premium-card p-4 bg-[#FFFEEF] flex flex-col justify-between border-brand-primary/15 hover:border-brand-primary/25">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-bold text-brand-charcoal/50 mb-2">
                      <span>{p.brand}</span>
                      <button 
                        onClick={() => toggleSaveProduct(p.id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Remove Bookmark"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="text-xs font-bold text-brand-charcoal truncate">{p.name}</h4>
                    
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-xs font-black text-brand-primary">{p.proteinScore} <span className="text-[9px] font-bold text-brand-charcoal/40">/100</span></span>
                      <span className="text-[10px] font-bold text-brand-charcoal/50">{p.calories} kcal</span>
                    </div>
                  </div>

                  <button
                    onClick={() => onProductSelect(p.id)}
                    className="w-full mt-4 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white text-[10px] font-extrabold py-2 rounded-lg flex items-center justify-center gap-1 transition-all duration-200"
                  >
                    View detailed analytics
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="premium-card p-8 text-center text-xs text-brand-charcoal/50 font-bold bg-[#FFFEEF]">
              No bookmarked items yet. Scan a product or search to save highlights.
            </div>
          )}
        </div>

        {/* Scan history logs list */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wider text-brand-charcoal/50 flex items-center gap-1.5">
            <History className="w-4 h-4 text-brand-primary" />
            Scan History Feed
          </h3>

          {scans.length > 0 ? (
            <div className="premium-card p-4 bg-[#FFFEEF] space-y-3 max-h-[400px] overflow-y-auto">
              {scans.map(s => (
                <div key={s.id} className="flex items-center justify-between p-3 bg-brand-background/35 rounded-xl border border-brand-primary/5 hover:border-brand-primary/20 transition-all">
                  <div className="truncate pr-3">
                    <h5 className="text-xs font-bold text-brand-charcoal truncate">{s.productName}</h5>
                    <div className="flex items-center gap-2 mt-0.5 text-[9px] font-bold text-brand-charcoal/40">
                      <span>{s.brand}</span>
                      <span>•</span>
                      <span>{s.date}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border uppercase ${
                      s.proteinScore >= 80 ? 'bg-[#4C9DB0]/10 text-[#30707E] border-[#4C9DB0]/20' : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      {s.proteinScore}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="premium-card p-8 text-center text-xs text-brand-charcoal/50 font-bold bg-[#FFFEEF]">
              Your scan ledger is currently empty.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
