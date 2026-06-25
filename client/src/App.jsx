import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import InstantAnalyze from './components/InstantAnalyze';
import { ShieldCheck, Github } from 'lucide-react';

function App() {
  const scrollToAnalyze = () => {
    const el = document.getElementById('analyze-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-brand-background text-brand-text flex flex-col justify-between">
      <div>
        {/* Sticky Navbar */}
        <Navbar />

        {/* Core Uploader Landing View */}
        <div className="animate-in fade-in duration-300">
          {/* Hero */}
          <Hero onAnalyzeClick={scrollToAnalyze} />

          {/* Core Upload & Results Pipeline Section */}
          <InstantAnalyze />
        </div>
      </div>

      {/* Handcrafted Premium Footer */}
      <footer className="bg-brand-cardBg border-t border-brand-primary/15 py-12 mt-16 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-6 h-6 rounded bg-brand-primary text-white text-xs font-bold shadow-soft">
              P
            </div>
            <span className="font-extrabold text-sm text-brand-charcoal">
              Protein<span className="text-brand-primary">Lens</span>
            </span>
          </div>

          <p className="text-xs font-bold text-brand-charcoal/50 text-center">
            ProteinLens © 2026. Made with ❤️ for true nutritional transparency. Bypassing deceptive front-labels.
          </p>

          <div className="flex items-center gap-4 text-xs font-bold text-brand-charcoal/60">
            <a href="#github" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <Github className="w-4 h-4" />
              Source
            </a>
            <a href="#disclaimer" className="hover:text-brand-primary transition-colors flex items-center gap-1">
              <ShieldCheck className="w-4 h-4" />
              Disclaimer
            </a>
          </div>

        </div>
      </footer>
    </div>
  );
}

export default App;
