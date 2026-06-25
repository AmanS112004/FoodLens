import React from 'react';
import { useApp } from '../store/context';
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Activity, Flame, ShieldCheck, IndianRupee } from 'lucide-react';

export default function AnalyticsDashboard() {
  const { analytics, scans } = useApp();

  // Construct charts data
  const scoreData = scans.map((s, idx) => ({
    name: `Scan ${idx + 1}`,
    score: s.proteinScore,
    nameFull: s.productName
  })).reverse();

  const savingsData = [
    { name: 'Calories Saved', amount: analytics.savedCalories, unit: 'kcal', color: '#4C9DB0' },
    { name: 'Money Saved', amount: analytics.savedMoney * 5, unit: '₹', color: '#FFEBAF' } // relative scaling
  ];

  return (
    <div className="space-y-6">
      
      {/* Analytics Summary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="premium-card p-4 bg-[#FFFEEF] flex flex-col justify-between">
          <span className="block text-[9px] font-black text-brand-charcoal/50 uppercase tracking-wider">Total Scans</span>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-brand-charcoal">{analytics.scansCount || scans.length}</span>
            <Activity className="w-5 h-5 text-brand-primary opacity-65" />
          </div>
        </div>

        <div className="premium-card p-4 bg-[#FFFEEF] flex flex-col justify-between">
          <span className="block text-[9px] font-black text-brand-charcoal/50 uppercase tracking-wider">Average Score</span>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-brand-primary">{analytics.avgScore || 78}</span>
            <ShieldCheck className="w-5 h-5 text-brand-primary" />
          </div>
        </div>

        <div className="premium-card p-4 bg-[#FFFEEF] flex flex-col justify-between">
          <span className="block text-[9px] font-black text-brand-charcoal/50 uppercase tracking-wider">Calories Saved</span>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-brand-charcoal">{analytics.savedCalories} <span className="text-xs font-bold text-brand-charcoal/55">kcal</span></span>
            <Flame className="w-5 h-5 text-orange-500 opacity-65" />
          </div>
        </div>

        <div className="premium-card p-4 bg-[#FFFEEF] flex flex-col justify-between">
          <span className="block text-[9px] font-black text-brand-charcoal/50 uppercase tracking-wider">Money Saved</span>
          <div className="flex items-center justify-between mt-2">
            <span className="text-2xl font-black text-brand-charcoal">₹{analytics.savedMoney * 8}</span>
            <IndianRupee className="w-4 h-4 text-green-600 opacity-65" />
          </div>
        </div>

      </div>

      {/* Animated Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Score Progression Line Chart */}
        <div className="premium-card p-5 bg-[#FFFEEF]">
          <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-4">Protein Score Purity Trendline</h4>
          
          <div className="h-56">
            {scoreData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(76, 157, 176, 0.08)" />
                  <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 700 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 9, fontWeight: 700 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFEEF', borderColor: 'rgba(76, 157, 176, 0.15)', borderRadius: '12px' }}
                    labelStyle={{ fontSize: '9px', fontWeight: 800, color: '#1C2526' }}
                    itemStyle={{ fontSize: '11px', fontWeight: 700 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#4C9DB0" 
                    strokeWidth={2.5} 
                    dot={{ fill: '#4C9DB0', r: 4 }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-brand-charcoal/40 font-bold">No scan history recorded yet.</div>
            )}
          </div>
        </div>

        {/* Weekly Scan volume Bar Chart */}
        <div className="premium-card p-5 bg-[#FFFEEF]">
          <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/60 mb-4">Weekly Scan Activity</h4>
          
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.scanTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(76, 157, 176, 0.08)" />
                <XAxis dataKey="name" tick={{ fontSize: 9, fontWeight: 700 }} />
                <YAxis tick={{ fontSize: 9, fontWeight: 700 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFEEF', borderColor: 'rgba(76, 157, 176, 0.15)', borderRadius: '12px' }}
                  labelStyle={{ fontSize: '9px', fontWeight: 800, color: '#1C2526' }}
                  itemStyle={{ fontSize: '11px', fontWeight: 700 }}
                />
                <Bar dataKey="scans" fill="#4C9DB0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
}
