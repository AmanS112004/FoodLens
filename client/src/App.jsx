import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import InstantAnalyze from './components/InstantAnalyze';
import BackgroundAnimation from './components/BackgroundAnimation';
import GlobalAtmosphere from './components/GlobalAtmosphere';
import NutrientParticles from './components/NutrientParticles';
import { ShieldCheck, Github } from 'lucide-react';

// Single Viewport Layout for the Landing Page
function HomeLayout() {
  const navigate = useNavigate();
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col justify-between relative bg-transparent select-none animate-in fade-in duration-300">
      {/* Floating Navbar */}
      <Navbar />

      {/* Centered Hero Content */}
      <main className="flex-grow flex items-center justify-center relative z-10 w-full px-4 sm:px-6 lg:px-8">
        <Hero onAnalyzeClick={() => navigate('/analyze')} />
      </main>

      {/* Handcrafted Faint-Border Footer (exactly 60px height) */}
      <footer className="bg-transparent border-t border-brand-primary/10 h-[60px] flex items-center select-none relative z-10 flex-shrink-0">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-5 h-5 rounded bg-brand-primary text-white text-[10px] font-bold shadow-soft">
              P
            </div>
            <span className="font-heading font-bold text-xs tracking-tight text-brand-charcoal">
              Protein<span className="text-brand-primary">Lens</span>
            </span>
          </div>

          <p className="text-[10px] font-bold text-brand-charcoal/40 text-center hidden md:block">
            ProteinLens © 2026. Bypassing deceptive front-labels.
          </p>

          <div className="flex items-center gap-4 text-[10px] font-bold text-brand-charcoal/50">
            <a href="#github" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <Github className="w-3.5 h-3.5" />
              Source
            </a>
            <a href="#disclaimer" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Disclaimer
            </a>
          </div>

        </div>
      </footer>
    </div>
  );
}

// Scrollable Layout for the Standalone Analyze Screen
function AnalyzeLayout() {
  return (
    <div className="min-h-screen text-brand-text flex flex-col justify-between relative bg-transparent overflow-x-hidden animate-in fade-in duration-300">
      <div>
        {/* Floating Navbar */}
        <Navbar />

        {/* Uploader and Report Contents */}
        <main className="relative z-10 w-full">
          <InstantAnalyze />
        </main>
      </div>

      {/* Standard Footer */}
      <footer className="bg-transparent border-t border-brand-primary/10 h-[60px] flex items-center select-none mt-12 relative z-10">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-5 h-5 rounded bg-brand-primary text-white text-[10px] font-bold shadow-soft">
              P
            </div>
            <span className="font-heading font-bold text-xs tracking-tight text-brand-charcoal">
              Protein<span className="text-brand-primary">Lens</span>
            </span>
          </div>

          <p className="text-[10px] font-bold text-brand-charcoal/40 text-center hidden md:block">
            ProteinLens © 2026. Bypassing deceptive front-labels.
          </p>

          <div className="flex items-center gap-4 text-[10px] font-bold text-brand-charcoal/50">
            <a href="#github" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <Github className="w-3.5 h-3.5" />
              Source
            </a>
            <a href="#disclaimer" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Disclaimer
            </a>
          </div>

        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Router>
      {/* Cinematic Background Layer System */}
      <GlobalAtmosphere />
      <BackgroundAnimation />
      <NutrientParticles />

      {/* Layout Routes */}
      <Routes>
        <Route path="/" element={<HomeLayout />} />
        <Route path="/analyze" element={<AnalyzeLayout />} />
      </Routes>
    </Router>
  );
}

export default App;
