import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className="sticky top-0 z-40 w-full transition-all duration-300 select-none"
      style={isScrolled ? {
        backgroundColor: 'rgba(255, 255, 255, 0.18)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 32px 0 rgba(76, 157, 176, 0.04)'
      } : {
        backgroundColor: 'transparent',
        borderBottom: '1px solid transparent'
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo Branding - subtle lift and glow hover */}
          <Link 
            to="/" 
            className="flex items-center gap-2.5 mx-auto sm:mx-0 hover:-translate-y-[2px] active:translate-y-0 transition-all duration-300 focus:outline-none group"
            style={{
              filter: 'drop-shadow(0 2px 8px rgba(76, 157, 176, 0.15))'
            }}
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-primary text-white shadow-soft transition-transform duration-300 group-hover:scale-105">
              <Flame className="w-5 h-5" />
            </div>
            <span className="font-heading font-bold text-xl tracking-tight text-brand-charcoal">
              Protein<span className="text-brand-primary group-hover:text-brand-primary/80 transition-colors">Lens</span>
            </span>
          </Link>

          {/* Slogan details on right (Desktop only) */}
          {/* <div className="hidden sm:block text-xs font-semibold text-brand-charcoal/50 select-none">
            Uncovering deceptive front-label claims.
          </div> */}

        </div>
      </div>
    </nav>
  );
}
