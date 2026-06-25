import React from 'react';

export default function GlobalAtmosphere() {
  return (
    <>
      {/* 1. Global Radial Gradient Backdrop (z-index: -20) */}
      <div 
        className="fixed inset-0 pointer-events-none select-none z-[-20]"
        style={{
          background: `
            radial-gradient(ellipse at top, rgba(252, 253, 200, 0.90) 0%, transparent 60%),
            radial-gradient(ellipse at center, rgba(255, 251, 220, 0.94) 30%, transparent 80%),
            radial-gradient(ellipse at bottom, rgba(248, 248, 235, 0.97) 0%, transparent 100%),
            #FCFDC8
          `
        }}
      />

      {/* 2. Drifting Ambient Light Blobs (z-index: -18) */}
      <div className="fixed inset-0 pointer-events-none select-none z-[-18] overflow-hidden">
        {/* Soft Moonstone Blue Light */}
        <div 
          className="moving-light-blob absolute rounded-full bg-brand-primary/20 w-[45vw] h-[45vw] min-w-[300px] min-h-[300px]"
          style={{
            top: '15%',
            left: '20%',
          }}
        />
        {/* Soft Vanilla Gold Light */}
        <div 
          className="moving-light-blob absolute rounded-full bg-brand-secondary/40 w-[35vw] h-[35vw] min-w-[250px] min-h-[250px]"
          style={{
            bottom: '10%',
            right: '15%',
            animationDelay: '-8s',
            animationDuration: '32s',
          }}
        />
      </div>

      {/* 3. Glass Haze Overlay Layer (z-index: -15) */}
      <div className="fixed inset-0 pointer-events-none select-none z-[-15] glass-haze" />

      {/* 4. Fine Noise Overlay Layer (z-index: -9, sits above animation canvas for seamless integration) */}
      <div className="fixed inset-0 pointer-events-none select-none z-[-9] noise-overlay" />
    </>
  );
}
