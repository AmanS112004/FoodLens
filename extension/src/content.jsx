import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  AlertTriangle, ExternalLink, X, HelpCircle, Sparkles, ChevronRight
} from 'lucide-react';
import './index.css';

function Overlay() {
  const [collapsed, setCollapsed] = useState(true);
  const [status, setStatus] = useState('idle'); // idle, scanning, success, error, low-confidence
  const [data, setData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Bounding box selection states
  const [selecting, setSelecting] = useState(false);
  const [isMouseDown, setIsMouseDown] = useState(false);
  const [startCoords, setStartCoords] = useState({ x: 0, y: 0 });
  const [currentCoords, setCurrentCoords] = useState({ x: 0, y: 0 });

  // Monitor screen resizing for mobile pill placement
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Listen for Escape key to cancel selection mode
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selecting) {
        setSelecting(false);
        setIsMouseDown(false);
        setStatus('idle');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selecting]);

  // Maps backend API response fields into standard overlay representation
  const mapAnalysisResponse = (rawResponse, isOcr) => {
    const p = rawResponse;
    const score = p.proteinScore || 50;

    // 1. Protein Efficiency (Grams per 100 kcal)
    let proteinEfficiency = 0;
    if (isOcr) {
      proteinEfficiency = p.proteinDensity?.efficiencyGramsPer100Kcal || 0;
    } else {
      const c = p.calories || 1;
      const pr = p.protein || 0;
      proteinEfficiency = Number(((pr / c) * 100).toFixed(1));
    }

    // 2. Sugar representation
    const addedSugar = isOcr ? p.extractedMacros?.addedSugar : p.addedSugars;
    const totalSugar = isOcr ? p.extractedMacros?.sugar : p.sugar;

    const hasAddedSugar = (addedSugar !== undefined && addedSugar !== null) ? addedSugar : 0;
    const totalSugarGrams = (totalSugar !== undefined && totalSugar !== null) ? totalSugar : 0;

    const sugarLevel = totalSugarGrams === 0 ? 'None' : totalSugarGrams <= 5 ? 'Low' : totalSugarGrams <= 10 ? 'Moderate' : 'High';

    // 3. Processing level representation
    let processingLevel = 'Moderate';
    if (isOcr) {
      const processingScore = p.scoreBreakdown?.processing !== undefined ? p.scoreBreakdown.processing : 15;
      processingLevel = processingScore >= 18 ? 'Minimal' : processingScore >= 12 ? 'Moderate' : 'Ultra';
    } else {
      const level = p.processingLevel || 'Processed';
      processingLevel = level === 'Minimal' ? 'Minimal' : level === 'Processed' ? 'Moderate' : 'Ultra';
    }

    // 4. One-line explanation text
    const pDensityWord = proteinEfficiency >= 10 ? 'Exceptional' : proteinEfficiency >= 7 ? 'Good' : proteinEfficiency >= 4.5 ? 'Moderate' : 'Low';
    const procWord = processingLevel === 'Minimal' ? 'minimal' : processingLevel === 'Moderate' ? 'moderate' : 'high';
    const oneLiner = `${pDensityWord} protein density with ${procWord} processing.`;

    // 5. Dynamic bullets (max 3)
    const bullets = [];
    // Bullet 1: Protein density
    if (proteinEfficiency >= 10) {
      bullets.push('✓ Exceptional protein density.');
    } else if (proteinEfficiency >= 7) {
      bullets.push('✓ Good protein density.');
    } else if (proteinEfficiency >= 4.5) {
      bullets.push('✓ Moderate protein density.');
    } else {
      bullets.push('⚠ Low protein density.');
    }
    // Bullet 2: Sugar
    if (hasAddedSugar === 0) {
      bullets.push('✓ No added sugar.');
    } else if (hasAddedSugar <= 5) {
      bullets.push('✓ Minimal added sugar.');
    } else {
      bullets.push('⚠ Contains added sugars.');
    }
    // Bullet 3: Processing
    if (processingLevel === 'Minimal') {
      bullets.push('✓ Minimally processed.');
    } else if (processingLevel === 'Moderate') {
      bullets.push('✓ Moderately processed.');
    } else {
      bullets.push('⚠ Ultra-processed product.');
    }

    // 6. Status Badge Text Mapping
    let badgeText = 'SITUATIONAL';
    if (score >= 80) badgeText = 'RECOMMENDED';
    else if (score < 50) badgeText = 'NOT WORTH IT';

    // 7. Low confidence checker
    const isLowConf = isOcr ? (p.confidence?.overallReliability < 60) : false;

    return {
      id: p.id || p.analysis_id,
      score,
      badge: badgeText,
      oneLiner,
      bullets: bullets.slice(0, 3),
      proteinEfficiency,
      sugarLevel,
      processingLevel,
      isLowConfidence: isLowConf
    };
  };

  // Mouse handlers for bounding box selection
  const handleMouseDown = (e) => {
    setIsMouseDown(true);
    setStartCoords({ x: e.clientX, y: e.clientY });
    setCurrentCoords({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    if (!isMouseDown) return;
    setCurrentCoords({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = (e) => {
    if (!isMouseDown) return;
    setIsMouseDown(false);

    const x = Math.min(startCoords.x, currentCoords.x);
    const y = Math.min(startCoords.y, currentCoords.y);
    const w = Math.abs(startCoords.x - currentCoords.x);
    const h = Math.abs(startCoords.y - currentCoords.y);

    if (w > 10 && h > 10) {
      triggerCropScan({ x, y, width: w, height: h });
    }
  };

  // Triggers background visible tab screenshot and crops to bounding box coordinates
  const triggerCropScan = (rect) => {
    setSelecting(false);
    setStatus('scanning');
    setCollapsed(false);

    console.log('[ProteinLens] Selection captured, requesting visible tab screenshot...');
    chrome.runtime.sendMessage({ type: 'CAPTURE_TAB' }, (response) => {
      if (!response || !response.success) {
        setStatus('error');
        setErrorMessage(response?.error || 'Failed to capture e-commerce page visible viewport.');
        return;
      }

      console.log('[ProteinLens] Screenshot captured. Loading on canvas...');
      const dataUrl = response.dataUrl;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // High-DPI & Retina coordinate scaling multiplier
        const dpr = window.devicePixelRatio || 1;
        const sx = rect.x * dpr;
        const sy = rect.y * dpr;
        const sw = rect.width * dpr;
        const sh = rect.height * dpr;

        canvas.width = sw;
        canvas.height = sh;

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

        // Convert canvas data to base64 Data URL for message passing
        const croppedBase64 = canvas.toDataURL('image/jpeg', 0.9);
        console.log('[ProteinLens] Cropped successfully. Uploading base64 payload to backend...');

        chrome.runtime.sendMessage({
          type: 'ANALYZE_IMAGE',
          base64Data: croppedBase64
        }, (analyzeRes) => {
          if (!analyzeRes) {
            setStatus('error');
            setErrorMessage('Failed to connect to background worker.');
          } else if (!analyzeRes.success) {
            setStatus('error');
            setErrorMessage(analyzeRes.error || 'Failed to extract nutrition from selection.');
          } else {
            const mapped = mapAnalysisResponse(analyzeRes.data, true);
            setData(mapped);
            setStatus(mapped.isLowConfidence ? 'low-confidence' : 'success');
          }
        });
      };
      img.src = dataUrl;
    });
  };

  const handleCtaClick = () => {
    const targetId = data?.id;
    if (targetId) {
      window.open(`http://localhost:5173/analyze?id=${targetId}`, '_blank');
    } else {
      window.open(`http://localhost:5173/analyze`, '_blank');
    }
  };

  // Helper to color-code status badges
  const getBadgeStyles = (badge) => {
    if (badge === 'RECOMMENDED') {
      return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    }
    if (badge === 'SITUATIONAL') {
      return 'text-amber-700 bg-amber-50 border-amber-200';
    }
    return 'text-red-700 bg-red-50 border-red-200';
  };

  const getBadgePrefix = (badge) => {
    if (badge === 'RECOMMENDED') return '🟢';
    if (badge === 'SITUATIONAL') return '🟡';
    return '🔴';
  };

  // Dynamic outer container class configurations
  const containerClasses = collapsed
    ? `fixed z-[999999] cursor-pointer shadow-premium hover:scale-105 active:scale-95 transition-all duration-300 glass-effect select-none font-sans flex items-center p-2 rounded-full border border-brand-primary/20 ` +
      (isMobile ? 'bottom-4 left-1/2 -translate-x-1/2' : 'bottom-6 right-6')
    : `fixed z-[999999] shadow-premium glass-effect text-brand-text flex flex-col font-sans select-none p-4 rounded-[24px] transition-all duration-300 w-[320px] max-w-[90vw] ` +
      (isMobile ? 'bottom-4 left-1/2 -translate-x-1/2' : 'bottom-6 right-6');

  // Render selection backdrop overlay inside host shadow DOM
  if (selecting) {
    return (
      <div 
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          backgroundColor: 'rgba(0, 0, 0, 0.45)',
          zIndex: 999998,
          cursor: 'crosshair'
        }}
      >
        {/* Floating Instruction Banner */}
        <div 
          style={{
            position: 'absolute',
            top: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#1C2526',
            color: '#FFFEEF',
            fontWeight: '800',
            fontSize: '12px',
            padding: '10px 20px',
            borderRadius: '99px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
            border: '1px solid rgba(76, 157, 176, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            pointerEvents: 'none',
            fontFamily: 'Outfit, sans-serif'
          }}
        >
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#4C9DB0', display: 'inline-block' }} className="animate-pulse" />
          Click & Drag to select the Nutrition Facts label (Press Esc to cancel)
        </div>

        {/* Selection bounding box indicator */}
        {isMouseDown && (
          <div 
            style={{
              position: 'fixed',
              border: '2px dashed #4C9DB0',
              backgroundColor: 'rgba(76, 157, 176, 0.12)',
              borderRadius: '4px',
              left: `${Math.min(startCoords.x, currentCoords.x)}px`,
              top: `${Math.min(startCoords.y, currentCoords.y)}px`,
              width: `${Math.abs(startCoords.x - currentCoords.x)}px`,
              height: `${Math.abs(startCoords.y - currentCoords.y)}px`,
              pointerEvents: 'none'
            }}
          />
        )}
      </div>
    );
  }

  // Render collapsed pill
  if (collapsed) {
    return (
      <div 
        onClick={() => {
          if (status === 'success' || status === 'low-confidence') {
            setCollapsed(false);
          } else {
            setSelecting(true);
          }
        }} 
        className={containerClasses}
      >
        <div className="w-7 h-7 rounded-full bg-brand-primary text-white text-xs font-black flex items-center justify-center shadow-soft">
          P
        </div>
        <div className="w-[1px] h-4 bg-brand-primary/25 ml-1.5 mr-1" />
        <span className="text-xs font-black text-brand-charcoal pr-2 whitespace-nowrap flex items-center">
          {status === 'scanning' ? (
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-ping" />
              Scanning...
            </span>
          ) : status === 'success' || status === 'low-confidence' ? (
            <span className="flex items-center gap-1">
              <span className="font-extrabold">{data?.score}</span>
              <span className="text-[9px] text-brand-charcoal/40 font-bold uppercase">Score</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-brand-primary hover:text-[#3d8c9e]">
              <span className="text-[10px]">📷</span>
              <span>Scan Label</span>
            </span>
          )}
        </span>
      </div>
    );
  }

  // Render expanded panel overlay
  return (
    <div className={containerClasses}>
      {/* Header section */}
      <div className="flex justify-between items-center pb-2 border-b border-brand-primary/10 select-none">
        <div className="flex items-center gap-1.5">
          <div className="w-5 h-5 rounded bg-brand-primary text-white text-[10px] font-black flex items-center justify-center">
            P
          </div>
          <span className="text-xs font-black tracking-wide">
            Protein<span className="text-brand-primary">Lens</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Crop scan icon button */}
          <button 
            onClick={() => setSelecting(true)}
            title="Scan new area"
            className="text-brand-charcoal/50 hover:text-brand-primary hover:bg-brand-primary/10 p-1.5 rounded-lg transition-colors focus:outline-none flex items-center justify-center"
          >
            <span className="text-xs">📷</span>
          </button>
          <button 
            onClick={() => setCollapsed(true)}
            className="text-brand-charcoal/50 hover:text-brand-charcoal hover:bg-brand-primary/10 p-1 rounded-lg transition-colors focus:outline-none"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Dynamic states inside expanded layout */}
      <div className="mt-3">
        {/* Loading state display */}
        {status === 'scanning' && (
          <div className="space-y-4 py-2">
            <div className="text-xs font-bold text-brand-charcoal/70 animate-pulse">
              Analyzing label...
            </div>
            <div className="w-32 h-6 rounded-full animate-shimmer bg-brand-primary/5" />
            <div className="w-24 h-10 rounded-lg animate-shimmer bg-brand-primary/5" />
            <div className="space-y-2 py-3 border-t border-b border-brand-primary/10">
              <div className="w-[90%] h-3.5 rounded animate-shimmer bg-brand-primary/5" />
              <div className="w-[75%] h-3.5 rounded animate-shimmer bg-brand-primary/5" />
              <div className="w-[80%] h-3.5 rounded animate-shimmer bg-brand-primary/5" />
            </div>
            <div className="w-full h-12 rounded-xl animate-shimmer bg-brand-primary/5" />
            <div className="w-full h-10 rounded-xl animate-shimmer bg-brand-primary/5" />
          </div>
        )}

        {/* Success state display */}
        {(status === 'success' || status === 'low-confidence') && data && (
          <div className="space-y-3">
            {/* Status Badge */}
            <div>
              <span className={`inline-flex items-center gap-1 px-3 py-1 border text-[10px] font-extrabold rounded-full ${getBadgeStyles(data.badge)}`}>
                <span>{getBadgePrefix(data.badge)}</span>
                <span>{data.badge}</span>
              </span>
            </div>

            {/* Score */}
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-extrabold text-brand-charcoal tracking-tight">
                {data.score}
              </span>
              <span className="text-sm font-bold text-brand-charcoal/40">/ 100</span>
            </div>

            {/* One-line explanation */}
            <p className="text-xs font-bold leading-relaxed text-brand-charcoal/80">
              “{data.oneLiner}”
            </p>

            {/* Bullets */}
            <div className="space-y-1.5 py-2.5 border-t border-b border-brand-primary/10">
              {data.bullets.map((bullet, idx) => {
                const isWarning = bullet.startsWith('⚠');
                const cleanBullet = bullet.replace(/^[✓⚠]\s*/, '');
                return (
                  <div key={idx} className="flex items-start gap-1.5 text-xs font-bold">
                    {isWarning ? (
                      <span className="text-amber-500 font-bold flex-shrink-0 mt-0.5">⚠️</span>
                    ) : (
                      <span className="text-emerald-500 font-bold flex-shrink-0 mt-0.5">✓</span>
                    )}
                    <span className="text-brand-charcoal/90 leading-tight">{cleanBullet}</span>
                  </div>
                );
              })}
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-1 bg-brand-primary/5 border border-brand-primary/10 rounded-xl p-2 text-center text-xs font-bold my-2">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-brand-charcoal/40 font-bold">Protein</span>
                <span className="font-extrabold text-brand-charcoal text-[11px] whitespace-nowrap mt-0.5">
                  {data.proteinEfficiency}g
                </span>
                <span className="text-[8px] text-brand-charcoal/40 font-semibold leading-none">/ 100 kcal</span>
              </div>
              <div className="border-l border-brand-primary/10 flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-brand-charcoal/40 font-bold">Sugar</span>
                <span className="font-extrabold text-brand-charcoal text-[11px] mt-0.5">
                  {data.sugarLevel}
                </span>
                <span className="text-[8px] text-brand-charcoal/40 font-semibold leading-none">level</span>
              </div>
              <div className="border-l border-brand-primary/10 flex flex-col">
                <span className="text-[9px] uppercase tracking-wider text-brand-charcoal/40 font-bold">Process</span>
                <span className="font-extrabold text-brand-charcoal text-[11px] mt-0.5">
                  {data.processingLevel}
                </span>
                <span className="text-[8px] text-brand-charcoal/40 font-semibold leading-none">level</span>
              </div>
            </div>

            {/* Low Confidence Warnings */}
            {status === 'low-confidence' && (
              <div className="text-[10px] font-bold text-amber-850 bg-amber-50/70 border border-amber-200/50 p-2 rounded-lg flex items-start gap-1.5 leading-relaxed my-2">
                <span className="flex-shrink-0 mt-0.5">⚠</span>
                <span>Limited label data. View full report to check details manually.</span>
              </div>
            )}

            {/* CTA Button */}
            <button 
              onClick={handleCtaClick}
              className="w-full btn-primary py-2.5 text-xs font-black tracking-wide uppercase flex items-center justify-center gap-1.5 rounded-xl shadow-soft"
            >
              View Full Analysis <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Error state display */}
        {status === 'error' && (
          <div className="py-4 space-y-3 text-center">
            <div className="flex justify-center text-amber-500 animate-bounce">
              <span className="text-3xl">⚠️</span>
            </div>
            <div className="text-xs font-extrabold text-brand-charcoal/90 leading-tight px-1">
              {errorMessage || 'Limited label data detected.'}
            </div>
            <p className="text-[10px] text-brand-charcoal/50 font-bold px-2 leading-relaxed">
              We couldn't extract nutrition automatically from this page. Click below to analyze manually.
            </p>
            <button 
              onClick={handleCtaClick}
              className="w-full btn-secondary py-2.5 text-xs font-black tracking-wide uppercase flex items-center justify-center gap-1.5 rounded-xl shadow-soft"
            >
              View Full Analysis <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Injects Chrome Extension shadow container and mounts React app
const initExtension = () => {
  if (document.getElementById('proteinlens-extension-host')) return;

  const host = document.createElement('div');
  host.id = 'proteinlens-extension-host';
  host.style.position = 'fixed';
  host.style.bottom = '0';
  host.style.right = '0';
  host.style.zIndex = '999999';
  document.body.appendChild(host);

  const shadowRoot = host.attachShadow({ mode: 'open' });
  const container = document.createElement('div');
  shadowRoot.appendChild(container);

  // Inject content.css stylesheet inside the shadow DOM context
  const styleLink = document.createElement('link');
  styleLink.rel = 'stylesheet';
  styleLink.href = chrome.runtime.getURL('dist/content.css');
  shadowRoot.appendChild(styleLink);

  // Inject Google Fonts Outfit & Inter inside the Shadow DOM context
  const fontsLink = document.createElement('link');
  fontsLink.rel = 'stylesheet';
  fontsLink.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;800;900&family=Inter:wght@300;400;600;700;900&display=swap';
  shadowRoot.appendChild(fontsLink);

  const root = createRoot(container);
  root.render(<Overlay />);
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initExtension);
} else {
  initExtension();
}
