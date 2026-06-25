import React from 'react';
import { Flame } from 'lucide-react';

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 w-full bg-brand-background/80 border-b border-brand-primary/10 backdrop-blur-nav shadow-soft select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Branding */}
          <div className="flex items-center gap-2.5 mx-auto sm:mx-0">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-primary text-white shadow-soft">
              <Flame className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-brand-charcoal">
              Protein<span className="text-brand-primary">Lens</span>
            </span>
          </div>

          {/* Slogan details on right (Desktop only) */}
          <div className="hidden sm:block text-xs font-semibold text-brand-charcoal/50">
            Uncovering deceptive front-label claims.
          </div>

        </div>
      </div>
    </nav>
  );
}
