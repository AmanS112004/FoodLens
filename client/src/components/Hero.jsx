import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../store/context';
import { ArrowRight, Sparkles, ArrowLeft } from 'lucide-react';

export default function Hero({ onAnalyzeClick }) {
  const { setActiveTab, scanState, triggerReset } = useApp();

  const containerRef = useRef(null);
  const outsideCircleRef = useRef(null);
  const insideCircleRef = useRef(null);
  const bloomRef = useRef(null);
  
  const timeRef = useRef(0);
  const rectRef = useRef({ left: 0, top: 0 });
  
  // High-performance inertia tracking refs
  const targetXRef = useRef(-500);
  const targetYRef = useRef(-500);
  const lensXRef = useRef(-500);
  const lensYRef = useRef(-500);
  
  const isHoveredRef = useRef(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Initial position starts off-screen (no auto-reveal on mount)
    if (outsideCircleRef.current) {
      outsideCircleRef.current.setAttribute('cx', -500);
      outsideCircleRef.current.setAttribute('cy', -500);
    }
    if (insideCircleRef.current) {
      insideCircleRef.current.setAttribute('cx', -500);
      insideCircleRef.current.setAttribute('cy', -500);
    }
    if (bloomRef.current) {
      bloomRef.current.style.transform = 'translate3d(-225px, -225px, 0)';
    }

    setInitialized(true);

    let animationFrameId;

    const updateLoop = () => {
      // If not hovered, target slides off-screen smoothly
      if (!isHoveredRef.current) {
        targetXRef.current = -500;
        targetYRef.current = -500;
      }

      // Smooth spring interpolation (inertia delay)
      lensXRef.current += (targetXRef.current - lensXRef.current) * 0.28;
      lensYRef.current += (targetYRef.current - lensYRef.current) * 0.28;

      // Directly mutate DOM parameters (bypasses React states and CSS variable reflows)
      if (outsideCircleRef.current) {
        outsideCircleRef.current.setAttribute('cx', lensXRef.current);
        outsideCircleRef.current.setAttribute('cy', lensYRef.current);
      }
      if (insideCircleRef.current) {
        insideCircleRef.current.setAttribute('cx', lensXRef.current);
        insideCircleRef.current.setAttribute('cy', lensYRef.current);
      }
      if (bloomRef.current) {
        bloomRef.current.style.transform = `translate3d(${lensXRef.current - 225}px, ${lensYRef.current - 225}px, 0)`;
      }

      animationFrameId = requestAnimationFrame(updateLoop);
    };

    animationFrameId = requestAnimationFrame(updateLoop);

    const handleMouseMove = (e) => {
      // Cache bounding rect on first hover entry to avoid layout thrashing
      if (!isHoveredRef.current) {
        if (containerRef.current) {
          rectRef.current = containerRef.current.getBoundingClientRect();
        }
        isHoveredRef.current = true;
      }

      const mouseX = e.clientX - rectRef.current.left;
      const mouseY = e.clientY - rectRef.current.top;
      
      // Snap coordinates instantly on initial hover entry
      if (lensXRef.current === -500 && lensYRef.current === -500) {
        lensXRef.current = mouseX;
        lensYRef.current = mouseY;
      }
      
      targetXRef.current = mouseX;
      targetYRef.current = mouseY;
    };

    const handleMouseLeave = () => {
      isHoveredRef.current = false;
      targetXRef.current = -500;
      targetYRef.current = -500;
      lensXRef.current = -500;
      lensYRef.current = -500;
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  if (scanState === 'result') {
    return (
      <div className="bg-white/30 border-b border-brand-primary/10 py-4 px-6 md:px-8 select-none flex items-center justify-between h-[80px] backdrop-blur-md animate-in fade-in duration-300">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded bg-brand-primary text-white text-base font-bold shadow-soft">
            P
          </div>
          <span className="font-heading font-extrabold text-lg text-brand-charcoal">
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
    <div className="relative w-full max-w-[1200px] mx-auto rounded-3xl transition-all duration-300 select-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full px-4 sm:px-6 lg:px-8">
        
        {/* Left Column: Text reveal, buttons, and features list */}
        <div className="lg:col-span-7 flex flex-col items-start justify-center space-y-8 text-left">
          
          {/* Interactive Animation Box (Captures mouse movement coordinates, left-aligned) */}
          <div 
            ref={containerRef}
            className="relative w-full flex flex-col items-start justify-center text-left cursor-none"
            style={{ minHeight: '260px' }}
          >
            
            {/* Soft Ambient Bloom Behind Lens (z-index: 5) */}
            <div 
              ref={bloomRef}
              className="absolute pointer-events-none z-[5] rounded-full mix-blend-screen"
              style={{
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(76, 157, 176, 0.05) 0%, transparent 70%)',
                willChange: 'transform',
                transform: 'translate3d(-200px, -200px, 0)'
              }}
            />

            {/* SVG Mask & Text Layer Container (z-index: 10) */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none select-none" style={{ zIndex: 10 }}>
              <defs>
                {/* Opaque backdrop with transparent reveal lens hole */}
                <mask id="outside-mask" maskUnits="userSpaceOnUse">
                  <rect width="100%" height="100%" fill="white" />
                  <circle ref={outsideCircleRef} cx="-500" cy="-500" r="125" fill="black" />
                </mask>
                {/* Black transparent backdrop with opaque circle lens reveal */}
                <mask id="inside-mask" maskUnits="userSpaceOnUse">
                  <rect width="100%" height="100%" fill="black" />
                  <circle ref={insideCircleRef} cx="-500" cy="-500" r="125" fill="white" />
                </mask>
              </defs>

              {/* Outside text: Completely black text, hidden inside lens boundary */}
              <foreignObject width="100%" height="100%" mask="url(#outside-mask)">
                <div className="w-full h-full flex items-center justify-start pointer-events-none">
                  <div className="font-heading text-5xl sm:text-6xl lg:text-[88px] font-black text-black leading-[1.1] text-left select-none w-full">
                    Stop trusting <br className="hidden sm:block" />protein labels.
                  </div>
                </div>
              </foreignObject>

              {/* Inside text: ONLY visible inside lens boundary (standard Moonstone blue) */}
              <foreignObject width="100%" height="100%" mask="url(#inside-mask)">
                <div className="w-full h-full flex items-center justify-start pointer-events-none">
                  <div 
                    className="font-heading text-5xl sm:text-6xl lg:text-[88px] font-black text-brand-primary leading-[1.1] text-left select-none w-full scale-[1.03] origin-left"
                    style={{
                      textShadow: '0 0 16px rgba(76, 157, 176, 0.3)'
                    }}
                  >
                    Uncover <br className="hidden sm:block" />the truth.
                  </div>
                </div>
              </foreignObject>
            </svg>

            {/* Dummy Layout Placeholder to preserve vertical document flow since SVG is absolute */}
            <div className="py-2 select-none opacity-0 pointer-events-none min-h-[220px] sm:min-h-[260px] lg:min-h-[280px] w-full">
              <div className="font-heading text-5xl sm:text-6xl lg:text-[88px] font-black leading-[1.1] text-left">
                Stop trusting <br className="hidden sm:block" />protein labels.
              </div>
            </div>
          </div>

          {/* Action buttons (halved widths: 150px) */}
          <div className="flex flex-row justify-start gap-4 pt-2 relative z-30 w-full">
            <button
              onClick={onAnalyzeClick}
              className="btn-primary py-3 w-[150px] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
            >
              Analyze Label
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('compare')}
              className="btn-secondary py-3 w-[150px] text-xs font-extrabold uppercase tracking-wider cursor-pointer"
            >
              Compare Products
            </button>
          </div>


        </div>

        {/* Right Column: Shaker Illustration */}
        <div className="lg:col-span-5 flex items-center justify-center relative z-10 select-none animate-in fade-in slide-in-from-right duration-500 delay-100">
          <img 
            src="/protein-shake-illustration-svg-download-png-5122476.webp" 
            alt="Protein Shake Illustration" 
            className="shaker-image"
            style={{
              filter: 'hue-rotate(-85deg) saturate(0.95) brightness(1.02)',
              WebkitFilter: 'hue-rotate(-85deg) saturate(0.95) brightness(1.02)',
            }}
            draggable="false"
          />
        </div>

      </div>
    </div>
  );
}
