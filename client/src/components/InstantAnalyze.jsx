import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../store/context';
import { 
  Upload, FileText, Sparkles, AlertTriangle, 
  CheckCircle, ShieldAlert, Award, RefreshCw, 
  ChevronDown, ChevronUp, Check, Trash2, ArrowRight
} from 'lucide-react';
import canvasConfetti from 'canvas-confetti';

const alternativeSnacks = [
  { name: 'The Whole Truth Bar', score: 82, efficiency: '12.1g', priceDiff: '+₹15', proteinDiff: '+8g', calDiff: '-30 kcal' },
  { name: 'Epigamia Greek Yogurt', score: 85, efficiency: '11.7g', priceDiff: '-₹10', proteinDiff: '+15g', calDiff: 'Same cals' },
  { name: 'Yogabar Protein Bar', score: 61, efficiency: '7.3g', priceDiff: '+₹5', proteinDiff: '+5g', calDiff: '+20 kcal' },
  { name: 'Phab Protein Bar', score: 54, efficiency: '8.5g', priceDiff: '+₹0', proteinDiff: '+6g', calDiff: 'Same cals' },
  { name: 'Fresh Paneer (100g)', score: 80, efficiency: '7.2g', priceDiff: '-₹15', proteinDiff: '+10g', calDiff: '+50 kcal' }
];

export default function InstantAnalyze() {
  const navigate = useNavigate();
  const { runImageAnalysis, loading, scanState, setScanState, resetCounter, triggerReset } = useApp();
  const [scanProgress, setScanProgress] = useState('');
  const [progressStep, setProgressStep] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [modalImageUrl, setModalImageUrl] = useState(null);
  const [showDeductions, setShowDeductions] = useState(false);
  const [selectedMacroShare, setSelectedMacroShare] = useState(null);
  const [showFloatingBar, setShowFloatingBar] = useState(false);

  React.useEffect(() => {
    if (resetCounter > 0) {
      clearAllFiles();
      setAnalysisResult(null);
      setIsRawDataOpen(false);
    }
  }, [resetCounter]);

  React.useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? (scrolled / docHeight) : 0;
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        setShowFloatingBar(true);
      } else {
        setShowFloatingBar(scrollPercent > 0.40);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [scanState]);
  
  // Load analysis report by ID if query parameter exists on mount
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      const fetchProductReport = async () => {
        setScanState('scanning');
        setScanProgress('Loading saved analysis report...');
        try {
          const response = await fetch(`http://localhost:5000/api/products/${id}`);
          if (!response.ok) throw new Error('Product not found or failed to load');
          const resData = await response.json();
          const product = resData.product;
          
          if (product && product.fullAnalysis) {
            setAnalysisResult(product.fullAnalysis);
            // Populate manual correction overrides
            setEditableMacros({
              name: product.fullAnalysis.extractedMacros.name || product.name,
              brand: product.fullAnalysis.extractedMacros.brand || product.brand,
              servingSize: product.fullAnalysis.extractedMacros.servingSize || product.servingSize,
              calories: product.fullAnalysis.extractedMacros.calories || product.calories,
              protein: product.fullAnalysis.extractedMacros.protein || product.protein,
              carbs: product.fullAnalysis.extractedMacros.carbs || product.carbs,
              fat: product.fullAnalysis.extractedMacros.fat || product.fat,
              fiber: product.fullAnalysis.extractedMacros.fiber || 0,
              sugar: product.fullAnalysis.extractedMacros.sugar || 0,
              addedSugar: product.fullAnalysis.extractedMacros.addedSugar || 0,
              ingredientsText: (product.fullAnalysis.extractedMacros.ingredients || []).join(', ')
            });
          } else {
            // Fallback for simple manually entered product objects
            const fallbackResult = {
              extractedMacros: {
                name: product.name,
                brand: product.brand,
                servingSize: product.servingSize || '1 Serving',
                calories: product.calories,
                protein: product.protein,
                carbs: product.carbs || 0,
                fat: product.fat || 0,
                ingredients: []
              },
              proteinScore: product.proteinScore || 50,
              recommendationStatus: product.verdict === 'Excellent' || product.verdict === 'Good' ? 'Suitable' : 'Situational',
              explanation: {
                summary: product.explanation || 'No details available.',
                strengths: [],
                weaknesses: [],
                recommendation: ''
              },
              proteinDensity: {
                efficiencyGramsPer100Kcal: Number(((product.protein / (product.calories || 1)) * 100).toFixed(1)),
                ratio: (product.protein / (product.calories || 1)) * 100,
                percentileText: 'Calculated directly from product macros'
              },
              calorieShares: {
                protein: Math.round(((product.protein * 4) / ((product.calories || 1) * 4)) * 100) || 30,
                carbs: Math.round(((product.carbs * 4) / ((product.calories || 1) * 4)) * 100) || 40,
                fat: Math.round(((product.fat * 9) / ((product.calories || 1) * 9)) * 100) || 30
              },
              scoreBreakdown: {
                proteinDensity: 20,
                sourceQuality: 15,
                processing: 15,
                satiety: 5,
                ingredientQuality: 10
              }
            };
            setAnalysisResult(fallbackResult);
            setEditableMacros({
              name: product.name,
              brand: product.brand,
              servingSize: product.servingSize || '1 Serving',
              calories: product.calories,
              protein: product.protein,
              carbs: product.carbs || 0,
              fat: product.fat || 0,
              fiber: 0,
              sugar: 0,
              addedSugar: 0,
              ingredientsText: ''
            });
          }
          setScanState('result');
        } catch (err) {
          console.error('Error fetching report:', err);
          setErrorMessage('Failed to load the analysis report. It may have expired or been deleted.');
          setScanState('idle');
        }
      };
      fetchProductReport();
    }
  }, []);

  
  // File upload states
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [isDragging, setIsDragging] = useState(false);

  // Analysis result state
  const [analysisResult, setAnalysisResult] = useState(null);
  
  // Collapsible breakdown state
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

  // Collapsible manual overrides state
  const [isRawDataOpen, setIsRawDataOpen] = useState(false);
  
  // Collapsible section states for Layer 2 & 3 redesign
  const [isSection2Open, setIsSection2Open] = useState(false);
  const [isSection3Open, setIsSection3Open] = useState(false);

  // Verdict details mapper
  const getVerdictDetails = (score) => {
    if (score >= 90) {
      return { 
        label: 'Excellent', 
        badgeBg: 'bg-emerald-600 text-white border-emerald-700', 
        textBg: 'bg-emerald-50 text-emerald-800 border-emerald-100',
        buyLabel: 'BUY', 
        verdict: 'YES', 
        verdictColor: 'text-emerald-600',
        verdictBg: 'bg-emerald-50 border border-emerald-250',
        reason: 'Excellent protein yield and top-tier ingredients configuration.' 
      };
    }
    if (score >= 80) {
      return { 
        label: 'Recommended', 
        badgeBg: 'bg-[#4C9DB0] text-white border-[#3d8c9e]', 
        textBg: 'bg-[#4C9DB0]/15 text-[#30707E] border-[#4C9DB0]/30',
        buyLabel: 'BUY', 
        verdict: 'YES', 
        verdictColor: 'text-emerald-600',
        verdictBg: 'bg-emerald-50 border border-emerald-250',
        reason: 'Solid protein source with clean/reasonable ingredients profile.' 
      };
    }
    if (score >= 65) {
      return { 
        label: 'Situational', 
        badgeBg: 'bg-amber-500 text-white border-amber-600', 
        textBg: 'bg-yellow-50 text-yellow-850 border-yellow-250',
        buyLabel: 'SITUATIONAL', 
        verdict: 'SITUATIONAL', 
        verdictColor: 'text-amber-600',
        verdictBg: 'bg-yellow-50 border border-yellow-250',
        reason: 'Decent protein source, but watch out for elevated carbohydrates, sugars, or fats.' 
      };
    }
    if (score >= 50) {
      return { 
        label: 'Questionable', 
        badgeBg: 'bg-orange-500 text-white border-orange-650', 
        textBg: 'bg-orange-50 text-orange-850 border-orange-250',
        buyLabel: 'QUESTIONABLE', 
        verdict: 'QUESTIONABLE', 
        verdictColor: 'text-orange-600',
        verdictBg: 'bg-orange-50 border border-orange-250',
        reason: 'Low protein yield or contains highly processed additives/fillers.' 
      };
    }
    return { 
      label: 'Avoid', 
      badgeBg: 'bg-red-500 text-white border-red-600', 
      textBg: 'bg-red-50 text-red-800 border-red-200',
      buyLabel: 'AVOID', 
      verdict: 'NO', 
      verdictColor: 'text-red-600',
      verdictBg: 'bg-red-50 border border-red-250',
      reason: 'Low protein yield or contains low biological-value protein fillers/excessive sweeteners.' 
    };
  };

  const getPercentileComparison = (ratio) => {
    if (ratio >= 15) return 'Higher than 95% of similar snacks.';
    if (ratio >= 10) return 'Higher than 85% of similar snacks.';
    if (ratio >= 6) return 'Higher than 55% of similar snacks.';
    if (ratio >= 4) return 'Higher than 35% of similar snacks.';
    return 'Lower than 80% of similar snacks.';
  };

  const [editableMacros, setEditableMacros] = useState({
    name: '',
    brand: '',
    servingSize: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    addedSugar: 0,
    ingredientsText: ''
  });

  // Recalculation math engine for user overrides
  const recalculateScore = (macros) => {
    const calories = Number(macros.calories) || 0;
    const protein = Number(macros.protein) || 0;
    const carbs = Number(macros.carbs) || 0;
    const fat = Number(macros.fat) || 0;
    const fiber = Number(macros.fiber) || 0;
    const sugar = Number(macros.sugar) || 0;
    const addedSugar = Number(macros.addedSugar) || 0;
    const ingredients = (macros.ingredientsText || '')
      .split(/[,;\n]/)
      .map(i => i.trim())
      .filter(i => i.length > 0);

    const ratio = calories > 0 ? Number(((protein / calories) * 100).toFixed(2)) : 0;
    let densityCategory = 'poor';
    if (ratio >= 15) densityCategory = 'excellent';
    else if (ratio >= 8) densityCategory = 'good';
    else if (ratio >= 5) densityCategory = 'average';

    // Source quality auditor
    let sourceModifier = 0;
    let sourceQuality = 'average';
    let mainSource = 'Unknown';
    let sourceExplanation = 'Protein sources appear balanced.';

    const lowerIngs = ingredients.map(i => i.toLowerCase());
    const hasWheyIsolate = lowerIngs.some(i => i.includes('whey isolate') || i.includes('whey protein isolate'));
    const hasWheyConcentrate = lowerIngs.some(i => i.includes('whey concentrate') || i.includes('whey protein concentrate'));
    const hasMilkProtein = lowerIngs.some(i => i.includes('milk protein') || i.includes('casein') || i.includes('milk solids'));
    const hasSoy = lowerIngs.some(i => i.includes('soy'));
    const hasPea = lowerIngs.some(i => i.includes('pea'));
    const hasGluten = lowerIngs.some(i => i.includes('gluten') || i.includes('gelatin'));

    if (hasWheyIsolate || hasWheyConcentrate || hasMilkProtein) {
      if (!hasGluten) {
        sourceQuality = 'excellent';
        sourceModifier = 15;
        mainSource = hasWheyIsolate ? 'Whey Protein Isolate' : 'Whey/Milk Protein';
        sourceExplanation = 'Primary source is highly bioavailable dairy protein.';
      } else {
        sourceQuality = 'poor';
        sourceModifier = -15;
        mainSource = 'Blended/Gluten';
        sourceExplanation = 'Contains low biological value protein fillers like wheat gluten or gelatin.';
      }
    } else if (hasSoy || hasPea) {
      sourceQuality = 'good';
      sourceModifier = 5;
      mainSource = hasSoy ? 'Soy Protein' : 'Pea Protein';
      sourceExplanation = 'Protein source comprises plant-based isolates.';
    }

    // Ingredient positives/concerns
    const positives = [];
    const concerns = [];

    if (ingredients.length > 0 && lowerIngs[0].includes('protein')) {
      positives.push('Protein source appears as the primary ingredient.');
    }
    if (sourceQuality === 'excellent') {
      positives.push('Contains high biological value proteins.');
    }
    if (addedSugar === 0 && sugar < 3) {
      positives.push('Zero refined added sugars detected.');
    }

    if (hasGluten) {
      concerns.push('Contains low-quality protein fillers like gluten/gelatin.');
    }
    if (addedSugar > 4 || sugar > 10) {
      concerns.push('Contains refined sugars or high glycemic sweeteners.');
    }
    const hasMaltodextrin = lowerIngs.some(i => i.includes('maltodextrin'));
    if (hasMaltodextrin) {
      concerns.push('Contains empty carbohydrate fillers/binders (Maltodextrin).');
    }
    const hasPalmOil = lowerIngs.some(i => i.includes('palm') || i.includes('hydrogenated'));
    if (hasPalmOil) {
      concerns.push('Contains processed fats or palm oil.');
    }

    if (positives.length === 0) positives.push('Provides dietary protein calories.');
    if (concerns.length === 0) positives.push('Clean ingredient configuration.');

    // Breakdown math
    let densityScore = 2;
    if (ratio >= 15) densityScore = 35;
    else if (ratio >= 8) densityScore = 22 + Math.round(((ratio - 8) / 7) * 12);
    else if (ratio >= 5) densityScore = 12 + Math.round(((ratio - 5) / 3) * 9);
    else densityScore = Math.max(2, Math.round((ratio / 5) * 11));

    let sourceScore = 5;
    if (sourceQuality === 'excellent') sourceScore = 20;
    else if (sourceQuality === 'good') sourceScore = 15;
    else if (sourceQuality === 'average') sourceScore = 10;

    let processingScore = 20;
    processingScore -= (hasMaltodextrin ? 5 : 0);
    processingScore -= (hasPalmOil ? 5 : 0);
    processingScore = Math.max(2, processingScore);

    let satietyScore = 3;
    if (ratio >= 15) satietyScore = 7;
    else if (ratio >= 8) satietyScore = 5;
    if (fiber > 2) satietyScore += 2;
    satietyScore = Math.min(10, satietyScore);

    let ingredientScore = 15;
    ingredientScore -= Math.round(addedSugar * 1.5);
    ingredientScore = Math.max(2, ingredientScore);

    const score = Math.max(5, Math.min(100, densityScore + sourceScore + processingScore + satietyScore + ingredientScore));

    let summary = '';
    let recommendation = '';
    if (score >= 80) {
      summary = `This snack is an excellent source of protein, with very low carbohydrates and fats.`;
      recommendation = 'Perfect choice for hitting protein targets efficiently.';
    } else if (score >= 60) {
      summary = `A solid protein source, but carries extra carbs or fats.`;
      recommendation = 'Good for meal replacements or recovery, but watch the calorie load.';
    } else if (score >= 40) {
      summary = `This snack contains some protein, but most calories come from carbs and fats.`;
      recommendation = 'Better for casual snacking than meeting serious protein goals.';
    } else {
      summary = `Extremely low protein efficiency. Calories are almost entirely driven by sugars, fats, or binders.`;
      recommendation = 'Consider swapping with a higher yield alternative to save empty calories.';
    }

    // Protein quality adjustment multiplier
    let multiplier = 1.0;
    let adjustmentReason = 'Whey/milk protein bio-absorption yield (100% digestibility)';
    if (hasGluten) {
      multiplier = 0.60;
      adjustmentReason = 'Low biological value protein source discount (gelatin/gluten/fillers)';
    } else if ((hasSoy || hasPea) && !hasWheyIsolate && !hasWheyConcentrate) {
      multiplier = 0.85;
      adjustmentReason = 'Plant protein source absorption yield (85% digestibility limit)';
    }
    const adjustedProtein = Number((protein * multiplier).toFixed(1));

    // Calorie shares
    const proteinCalories = protein * 4;
    const carbCalories = carbs * 4;
    const fatCalories = fat * 9;
    const totalCalCalc = proteinCalories + carbCalories + fatCalories || 1;
    const proteinShare = Math.round((proteinCalories / totalCalCalc) * 100);
    const carbShare = Math.round((carbCalories / totalCalCalc) * 100);
    const fatShare = Math.max(0, 100 - proteinShare - carbShare);

    const getPercentileText = (r) => {
      if (r >= 15) return 'Top 5% among protein snacks';
      if (r >= 10) return 'Top 15% among protein snacks';
      if (r >= 6) return 'Top 45% among protein snacks';
      if (r >= 4) return 'Bottom 35% among protein snacks';
      return 'Bottom 18% among protein snacks';
    };

    setAnalysisResult(prev => ({
      ...prev,
      extractedMacros: {
        ...prev.extractedMacros,
        name: macros.name,
        brand: macros.brand,
        servingSize: macros.servingSize,
        calories,
        protein,
        carbs,
        fat,
        fiber,
        sugar,
        addedSugar,
        ingredients
      },
      proteinScore: score,
      scoreBreakdown: {
        proteinDensity: densityScore,
        sourceQuality: sourceScore,
        processing: processingScore,
        satiety: satietyScore,
        ingredientQuality: ingredientScore
      },
      proteinDensity: {
        ratio,
        category: densityCategory,
        efficiencyGramsPer100Kcal: Number(ratio.toFixed(1)),
        percentileText: getPercentileText(ratio)
      },
      proteinAdjustment: {
        detected: protein,
        adjusted: adjustedProtein,
        reason: adjustmentReason
      },
      calorieShares: {
        protein: proteinShare,
        carbs: carbShare,
        fat: fatShare
      },
      sourceAnalysis: { sourceQuality, mainSource, explanation: sourceExplanation },
      intelligence: { positives, concerns },
      explanation: { summary, strengths: positives, weaknesses: concerns, recommendation }
    }));
  };

  const handleUpdateOverride = (e) => {
    e.preventDefault();
    recalculateScore(editableMacros);
    canvasConfetti({
      particleCount: 50,
      spread: 40,
      origin: { y: 0.8 },
      colors: ['#4C9DB0', '#FFEBAF']
    });
  };

  // Multiple File Upload Handlers
  const handleFilesArrayChange = (filesList) => {
    const filesArray = Array.from(filesList).filter(file => file.type.startsWith('image/'));
    
    if (filesArray.length === 0) {
      setErrorMessage('Please select valid image files (PNG, JPG, or WEBP).');
      return;
    }

    if (selectedFiles.length >= 3) {
      setErrorMessage('Maximum of 3 images can be uploaded.');
      return;
    }

    const newFiles = filesArray.slice(0, 3 - selectedFiles.length);
    if (newFiles.length === 0) return;

    const newUrls = newFiles.map(file => URL.createObjectURL(file));

    setSelectedFiles(prev => [...prev, ...newFiles]);
    setPreviewUrls(prev => [...prev, ...newUrls]);
    setErrorMessage('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesArrayChange(e.dataTransfer.files);
    }
  };

  const removeFile = (index) => {
    const urlToRemove = previewUrls[index];
    if (urlToRemove) {
      URL.revokeObjectURL(urlToRemove);
    }
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const clearAllFiles = () => {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setSelectedFiles([]);
    setPreviewUrls([]);
    setErrorMessage('');
  };

  // Trigger Combined analysis
  const triggerCombinedAnalysis = async () => {
    if (selectedFiles.length === 0) return;

    setScanState('scanning');
    setProgressStep(0);
    setErrorMessage('');

    const progressLogs = [
      'Uploading label images...',
      'Extracting raw text content...',
      'Understanding nutrition entities...',
      'Running macro consistency checks...',
      'Constructing explanation & score...'
    ];

    const interval = setInterval(() => {
      setProgressStep((prev) => {
        if (prev < progressLogs.length - 1) {
          setScanProgress(progressLogs[prev + 1]);
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 850);

    setScanProgress(progressLogs[0]);

    try {
      const data = await runImageAnalysis(selectedFiles);
      clearInterval(interval);
      
      setAnalysisResult(data);
      
      // Populate manual correction overrides
      setEditableMacros({
        name: data.extractedMacros.name || 'Scanned Product',
        brand: data.extractedMacros.brand || 'Unknown Brand',
        servingSize: data.extractedMacros.servingSize || '30g',
        calories: data.extractedMacros.calories || 0,
        protein: data.extractedMacros.protein || 0,
        carbs: data.extractedMacros.carbs || 0,
        fat: data.extractedMacros.fat || 0,
        fiber: data.extractedMacros.fiber || 0,
        sugar: data.extractedMacros.sugar || 0,
        addedSugar: data.extractedMacros.addedSugar || 0,
        ingredientsText: (data.extractedMacros.ingredients || []).join(', ')
      });

      setScanState('result');
      if ((data.confidence?.overallReliability || 85) < 60) {
        setIsRawDataOpen(true);
      }

      if (data.proteinScore >= 80) {
        canvasConfetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.8 },
          colors: ['#4C9DB0', '#FFEBAF', '#FFFFFF']
        });
      }
    } catch (err) {
      clearInterval(interval);
      setErrorMessage(err.message || 'Combined analysis pipeline failed. Please try again.');
      setScanState('idle');
    }
  };

  const resetAnalysis = () => {
    clearAllFiles();
    setScanState('idle');
    setAnalysisResult(null);
    setIsRawDataOpen(false);
    setIsSection2Open(false);
    setIsSection3Open(false);
  };

  const getVerdictBadge = (score) => {
    if (score >= 80) return { label: 'Excellent Yield', bg: 'bg-[#4C9DB0]/15 text-[#30707E] border-[#4C9DB0]/30' };
    if (score >= 60) return { label: 'Good Yield', bg: 'bg-emerald-50 text-emerald-800 border-emerald-250' };
    if (score >= 45) return { label: 'Average Quality', bg: 'bg-yellow-50 text-yellow-850 border-yellow-250' };
    return { label: 'Avoid (Low Efficiency)', bg: 'bg-red-50 text-red-800 border-red-200' };
  };

  const getFieldStatus = (fieldKey, currentVal) => {
    if (!analysisResult) return { label: 'OCR', color: 'bg-amber-50 text-[#1C2526] border-amber-200' };
    const originalVal = analysisResult.extractedMacros[fieldKey];
    
    const standardCurrent = typeof currentVal === 'number' ? currentVal : String(currentVal || '').trim();
    const originalRef = fieldKey === 'ingredientsText' 
      ? (analysisResult.extractedMacros.ingredients || []).join(', ') 
      : originalVal;
    const standardOriginal = typeof originalRef === 'number' ? originalRef : String(originalRef || '').trim();
    
    if (standardCurrent !== standardOriginal) {
      return { label: 'User Edited', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
    }
    
    const overallRel = analysisResult.confidence?.overallReliability || 85;
    if (overallRel > 75) {
      return { label: 'Verified', color: 'bg-emerald-50 text-emerald-700 border-emerald-250' };
    }
    return { label: 'OCR', color: 'bg-amber-50 text-[#1C2526] border-amber-200' };
  };

  return (
    <div id="analyze-section" className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-300 ${scanState === 'result' ? 'py-6' : 'py-16'}`}>
      
      {/* Standalone navigation subheader */}
      <div className="max-w-4xl mx-auto mb-8 flex justify-between items-center select-none animate-in fade-in duration-300">
        <button 
          onClick={() => {
            triggerReset();
            navigate('/');
          }}
          className="flex items-center gap-1.5 text-xs font-black text-brand-primary hover:text-brand-primary/80 transition-colors focus:outline-none uppercase tracking-wider"
        >
          ← Back to Home
        </button>
        {scanState === 'result' && (
          <button 
            onClick={triggerReset}
            className="flex items-center gap-1.5 text-xs font-black text-brand-primary hover:text-brand-primary/80 transition-colors focus:outline-none uppercase tracking-wider"
          >
            Scan another product →
          </button>
        )}
      </div>

      {/* Header section - ANALYZE */}
      {scanState !== 'result' && (
        <div className="text-center max-w-3xl mx-auto mb-12 select-none">
          <h2 className="text-3xl font-extrabold tracking-tight text-brand-charcoal mb-3">
            Analyze
          </h2>
          <p className="text-base text-brand-charcoal/70 font-medium font-outfit">
            Upload up to 3 label photos (such as front packaging, nutrition facts, and ingredients block). Our pipeline will combine the OCR readouts and output an explainable score.
          </p>
        </div>
      )}

      <div className="max-w-7xl mx-auto">
        
        {/* IDLE STATE: Upload Box */}
        {scanState === 'idle' && (
          <div className="max-w-4xl mx-auto">
            <div 
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={(e) => { e.preventDefault(); setIsDragging(true); }}
              onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
              onDrop={handleDrop}
              className={`space-y-6 rounded-2xl transition-all duration-300 ${
                isDragging ? 'bg-brand-primary/10 ring-2 ring-brand-primary/30 p-2' : ''
              }`}
            >
              
              {selectedFiles.length > 0 ? (
                // Previews Grid
                <div className="premium-card p-8 border-brand-primary/20 bg-brand-primary/5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70 mb-4 select-none">
                    Selected Images ({selectedFiles.length} / 3)
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                    {previewUrls.map((url, idx) => (
                      <div key={idx} className="relative group rounded-xl border border-brand-primary/25 shadow-soft bg-white p-2 flex items-center justify-center min-h-[140px]">
                        <img src={url} alt={`Upload preview ${idx}`} className="max-h-28 object-contain mix-blend-multiply" />
                        <button 
                          onClick={() => removeFile(idx)}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-650 hover:bg-red-750 text-white flex items-center justify-center transition-all shadow-md"
                          title="Remove image"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    {selectedFiles.length < 3 && (
                      <div 
                        onClick={() => document.getElementById('file-upload-input').click()}
                        className="border-2 border-dashed border-brand-primary/20 hover:border-brand-primary/50 bg-brand-primary/5 hover:bg-brand-primary/10 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer min-h-[140px] transition-all select-none"
                      >
                        <Upload className="w-5 h-5 text-brand-primary mb-1" />
                        <span className="text-[10px] font-bold text-brand-primary">Add Photo</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-4 justify-center">
                    <button
                      onClick={triggerCombinedAnalysis}
                      disabled={loading}
                      className="btn-primary py-2.5 px-6 text-xs font-extrabold uppercase tracking-wide flex items-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      Audit Combined Labels
                    </button>
                    <button
                      onClick={clearAllFiles}
                      className="btn-secondary py-2.5 px-6 text-xs font-bold border-red-200 text-red-650 hover:bg-red-50"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              ) : (
                // Empty Dropzone
                <div className="premium-card p-10 border-2 border-dashed border-brand-primary/20 bg-brand-primary/5 flex flex-col items-center justify-center text-center min-h-[350px]">
                  <div 
                    onClick={() => document.getElementById('file-upload-input').click()}
                    className="w-14 h-14 rounded-full bg-brand-primary/15 flex items-center justify-center text-brand-primary mb-5 shadow-soft cursor-pointer hover:bg-brand-primary/25 hover:scale-105 transition-all"
                  >
                    <Upload className="w-7 h-7" />
                  </div>
                  
                  <h3 className="text-lg font-bold text-brand-charcoal mb-2 select-none">Upload product label photos</h3>
                  <p className="text-xs text-brand-charcoal/60 max-w-sm mb-6 leading-relaxed select-none">
                    Drag and drop up to 3 package photos, ingredient panels, or nutrition screenshots here, or click below.
                  </p>

                  <input 
                    type="file" 
                    id="file-upload-input" 
                    multiple
                    accept="image/png, image/jpeg, image/jpg, image/webp" 
                    className="hidden" 
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleFilesArrayChange(e.target.files);
                      }
                    }}
                  />

                  <button
                    onClick={() => document.getElementById('file-upload-input').click()}
                    className="btn-secondary py-2.5 px-6 text-xs font-bold border-brand-primary/25 text-brand-primary hover:bg-brand-primary/10"
                  >
                    Select Photos (Max 3)
                  </button>
                </div>
              )}

              {errorMessage && (
                <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded-xl flex items-center gap-3 text-xs font-bold animate-in fade-in">
                  <AlertTriangle className="w-4.5 h-4.5 text-red-650 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SCANNING STATE */}
        {scanState === 'scanning' && (
          <div className="max-w-4xl mx-auto">
            <div className="premium-card p-12 flex flex-col items-center justify-center text-center space-y-6 min-h-[400px]">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-brand-primary animate-pulse" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-brand-charcoal">Running Combined Pipeline</h3>
                <p className="text-xs text-brand-charcoal/50 max-w-xs mx-auto">OCR.space is transcribing details from all photos and matching ingredients.</p>
              </div>

              <div className="w-full max-w-md bg-brand-primary/10 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-brand-primary h-1.5 transition-all duration-300" 
                  style={{ width: `${((progressStep + 1) / 5) * 100}%` }} 
                />
              </div>

              <p className="text-xs font-bold text-brand-primary bg-brand-primary/15 px-5 py-2.5 rounded-xl animate-pulse tracking-tight border border-brand-primary/10">
                {scanProgress}
              </p>
            </div>
          </div>
        )}
         {/* RESULTS STATE */}
        {scanState === 'result' && analysisResult && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Low-Confidence Banner Warning */}
            {((analysisResult.confidence?.overallReliability || 85) < 60) && (
              <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-950 rounded-xl flex items-start gap-2 text-xs font-bold">
                <AlertTriangle className="w-5 h-5 text-yellow-650 flex-shrink-0 mt-0.5 animate-pulse" />
                <div className="space-y-2 text-[11px]">
                  <p className="font-black text-yellow-900 leading-tight">Low extraction confidence. Review highlighted fields below.</p>
                  <p className="font-medium leading-relaxed opacity-75">
                    Some sections of the nutrition facts label or ingredients list were not completely clear. Please verify the fields in the trust verification block at the bottom.
                  </p>
                </div>
              </div>
            )}
            
            {/* ========================================================================= */}
            {/* LAYER 1: INSTANT VERDICT (Hero Card, always visible)                      */}
            {/* ========================================================================= */}
            <div className="premium-card p-6 border-brand-primary/20 bg-brand-cardBg shadow-premium select-none">
              {/* Product Name & Brand */}
              <div>
                <h3 className="text-2xl font-black text-brand-charcoal leading-tight font-outfit">
                  {editableMacros.name || 'Audited Product'}
                </h3>
                <p className="text-xs font-extrabold text-brand-charcoal/50 uppercase tracking-wider mt-0.5">
                  {editableMacros.brand || 'Unknown'} • Brand
                </p>
              </div>

              {(() => {
                const verdictDetails = getVerdictDetails(analysisResult.proteinScore);
                const topStrengths = (analysisResult.explanation.strengths || []).slice(0, 2);
                const topConcerns = (analysisResult.explanation.weaknesses || []).slice(0, 2);
                
                return (
                  <>
                    <div className="flex items-center gap-3 mt-4 flex-wrap">
                      <span className={`px-4 py-2 border-2 rounded-xl text-lg font-black tracking-wider uppercase ${verdictDetails.textBg}`}>
                        {verdictDetails.buyLabel}
                      </span>
                      <span className="text-xl font-black text-brand-charcoal">
                        Score {analysisResult.proteinScore} / 100
                      </span>
                    </div>

                    <p className="text-xs font-bold text-brand-charcoal/80 mt-3 leading-relaxed">
                      {analysisResult.explanation.summary}
                    </p>

                    {/* Quick Strengths and Concerns Bullets */}
                    <div className="space-y-1.5 mt-3 border-t border-brand-primary/5 pt-3">
                      {topStrengths.map((str, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs font-bold text-emerald-800">
                          <span className="text-emerald-500 font-extrabold">✓</span>
                          <span>{str}</span>
                        </div>
                      ))}
                      {topConcerns.map((weak, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-xs font-bold text-amber-850">
                          <span className="text-amber-500 font-extrabold">⚠</span>
                          <span>{weak}</span>
                        </div>
                      ))}
                    </div>

                    {/* Protein Efficiency Sub-Card */}
                    <div className="border-t border-brand-primary/10 pt-4 mt-4 flex items-center justify-between gap-4">
                      <div>
                        <span className="block text-[10px] font-extrabold text-brand-charcoal/50 uppercase tracking-wider">
                          Protein Efficiency
                        </span>
                        <span className="text-2xl font-black text-brand-charcoal leading-none mt-1 block">
                          {analysisResult.proteinDensity.efficiencyGramsPer100Kcal}g <span className="text-xs font-bold text-brand-charcoal/60">per 100 kcal</span>
                        </span>
                        <span className="block text-[10px] text-brand-charcoal/40 font-bold mt-1">
                          {getPercentileComparison(analysisResult.proteinDensity.ratio)}
                        </span>
                      </div>
                      
                      {previewUrls[0] && (
                        <div 
                          onClick={() => setModalImageUrl(previewUrls[0])}
                          className="w-[72px] h-[72px] rounded-xl border border-brand-primary/10 bg-white p-1 flex items-center justify-center overflow-hidden flex-shrink-0 shadow-soft cursor-pointer hover:border-brand-primary/30 transition-all relative group"
                        >
                          <img src={previewUrls[0]} alt="Extracted thumbnail" className="max-w-full max-h-full object-contain mix-blend-multiply" />
                          <div className="absolute inset-0 bg-brand-charcoal/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[8px] font-bold">
                            Zoom
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Click to expand layer 2 */}
                    <div className="flex justify-center mt-4 border-t border-brand-primary/5 pt-2">
                      <button 
                        onClick={() => {
                          setIsSection2Open(prev => !prev);
                          if (!isSection2Open) {
                            setTimeout(() => {
                              const el = document.getElementById('section-reasoning');
                              if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }, 100);
                          }
                        }}
                        className="text-xs font-black text-brand-primary hover:underline flex items-center gap-1 focus:outline-none"
                      >
                        <span>{isSection2Open ? 'Hide reasoning' : 'See Why'}</span>
                        <ChevronDown className={`w-3.5 h-3.5 transform transition-transform duration-200 ${isSection2Open ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* ========================================================================= */}
            {/* LAYER 2: REASONING ACCORDION (Why did we say BUY?)                          */}
            {/* ========================================================================= */}
            <div id="section-reasoning" className="premium-card p-0 overflow-hidden border-brand-primary/10 shadow-premium">
              <button 
                onClick={() => setIsSection2Open(prev => !prev)}
                className="w-full flex items-center justify-between p-5 text-sm font-black text-brand-charcoal hover:bg-brand-primary/5 transition-colors focus:outline-none"
              >
                <span className="flex items-center gap-2 font-outfit">
                  <span>📊</span> Why did we say {getVerdictDetails(analysisResult.proteinScore).buyLabel}?
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-brand-charcoal/40">{isSection2Open ? 'Collapse' : 'Expand'}</span>
                  <ChevronDown className={`w-4 h-4 transform transition-transform duration-200 ${isSection2Open ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {isSection2Open && (
                <div className="p-5 border-t border-brand-primary/10 space-y-6 bg-brand-cardBg/30 animate-in fade-in duration-200">
                  
                  {/* Big Question Card: Should I buy this? */}
                  {(() => {
                    const verdictDetails = getVerdictDetails(analysisResult.proteinScore);
                    
                    const proQualityText = analysisResult.proteinAdjustment.detected === analysisResult.proteinAdjustment.adjusted 
                      ? 'Protein quality is excellent.' 
                      : `Protein source digestibility is adjusted (${analysisResult.proteinAdjustment.reason}).`;
                    
                    const calReasonText = analysisResult.extractedMacros.calories < 150 
                      ? 'Calories are very reasonable.' 
                      : 'Calories are higher, check overall macro limits.';

                    const ingReasonText = analysisResult.proteinScore >= 80 
                      ? 'Ingredients are clean and high quality.' 
                      : analysisResult.proteinScore >= 65 
                      ? 'Ingredients are moderately clean.' 
                      : 'Ingredients are highly processed or contain fillers.';

                    return (
                      <div className={`p-6 rounded-2xl ${verdictDetails.textBg} border shadow-soft space-y-4`}>
                        <div className="flex justify-between items-start border-b border-brand-primary/10 pb-3">
                          <div>
                            <h4 className="text-base font-black text-brand-charcoal font-outfit">Should I buy this?</h4>
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-black block leading-none select-none tracking-tight">
                              {verdictDetails.icon} {verdictDetails.verdict}
                            </span>
                            <span className="text-[9px] font-bold text-brand-charcoal/50 block mt-1">Confidence {analysisResult.confidence?.overallReliability || 85}%</span>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs font-bold text-brand-charcoal/80">
                          <div className="flex items-start gap-2">
                            <span className="text-brand-primary mt-0.5">✓</span>
                            <span>{proQualityText}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-brand-primary mt-0.5">✓</span>
                            <span>{calReasonText}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-brand-primary mt-0.5">✓</span>
                            <span>{ingReasonText}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Score Breakdown (from the previous Section 2) */}
                  <div className="space-y-4">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 select-none">
                      Score Construction
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                      {/* Radial Score Explanation */}
                      <div className="md:col-span-4 flex flex-col items-center justify-center border-r border-brand-primary/10 pr-6 select-none">
                        <div className="relative w-24 h-24 flex items-center justify-center bg-white rounded-full shadow-soft border border-brand-primary/10 mb-2">
                          <svg className="w-full h-full transform -rotate-90">
                            <circle cx="48" cy="48" r="40" className="stroke-brand-secondary" strokeWidth="6" fill="transparent" />
                            <circle cx="48" cy="48" r="40" className="stroke-brand-primary" strokeWidth="6" fill="transparent"
                              strokeDasharray={2 * Math.PI * 40}
                              strokeDashoffset={2 * Math.PI * 40 * (1 - analysisResult.proteinScore / 100)}
                              strokeLinecap="round"
                            />
                          </svg>
                          <span className="absolute text-2xl font-black text-brand-charcoal">{analysisResult.proteinScore}</span>
                        </div>
                        <span className="text-[10px] font-black text-brand-charcoal text-center">{analysisResult.proteinDensity.percentileText}</span>
                      </div>

                      {/* Sub-parameters Mini-bars */}
                      <div className="md:col-span-8 space-y-3">
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-brand-charcoal/70">
                            <span>Protein Yield (Density)</span>
                            <span>{analysisResult.scoreBreakdown.proteinDensity} <span className="opacity-50">/ 35</span></span>
                          </div>
                          <div className="h-2 w-full bg-brand-primary/10 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-primary rounded-full" style={{ width: `${(analysisResult.scoreBreakdown.proteinDensity / 35) * 100}%` }} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-brand-charcoal/70">
                            <span>Bio-absorption Quality</span>
                            <span>{analysisResult.scoreBreakdown.sourceQuality} <span className="opacity-50">/ 20</span></span>
                          </div>
                          <div className="h-2 w-full bg-brand-primary/10 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(analysisResult.scoreBreakdown.sourceQuality / 20) * 100}%` }} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-brand-charcoal/70">
                            <span>Processing Deductions</span>
                            <span>{analysisResult.scoreBreakdown.processing} <span className="opacity-50">/ 20</span></span>
                          </div>
                          <div className="h-2 w-full bg-brand-primary/10 rounded-full overflow-hidden">
                            <div className="h-full bg-[#4C9DB0] rounded-full" style={{ width: `${(analysisResult.scoreBreakdown.processing / 20) * 100}%` }} />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="flex justify-between text-xs font-bold text-brand-charcoal/70">
                            <span>Glycemic & Ingredients</span>
                            <span>{analysisResult.scoreBreakdown.ingredientQuality} <span className="opacity-50">/ 15</span></span>
                          </div>
                          <div className="h-2 w-full bg-brand-primary/10 rounded-full overflow-hidden">
                            <div className="h-full bg-[#FFEBAF] border border-brand-primary/10 rounded-full" style={{ width: `${(analysisResult.scoreBreakdown.ingredientQuality / 15) * 100}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Drivers list */}
                    <div className="p-4 bg-white border border-brand-primary/10 rounded-xl space-y-3 shadow-soft mt-3">
                      <h5 className="text-[10px] font-black uppercase tracking-wider text-brand-primary">
                        Top Drivers
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="text-[9px] font-black text-emerald-800 uppercase tracking-wider">Score Boosters</div>
                          <ul className="space-y-1">
                            {analysisResult.scoreDeductions?.positives?.slice(0, 3).map((item, idx) => (
                              <li key={idx} className="text-xs font-bold text-brand-charcoal/80 flex items-center gap-1.5">
                                <span className="text-emerald-600">↑</span>
                                <span>{item.name} (+{item.value})</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-2">
                          <div className="text-[9px] font-black text-red-800 uppercase tracking-wider">Penalties / Deductions</div>
                          <ul className="space-y-1">
                            {analysisResult.scoreDeductions?.negatives && analysisResult.scoreDeductions.negatives.length > 0 ? (
                              analysisResult.scoreDeductions.negatives.slice(0, 3).map((item, idx) => (
                                <li key={idx} className="text-xs font-bold text-brand-charcoal/80 flex items-center gap-1.5">
                                  <span className="text-red-655">↓</span>
                                  <span>{item.name} (-{item.value})</span>
                                </li>
                              ))
                            ) : (
                              <li className="text-xs font-semibold text-brand-charcoal/50 italic">No score deductions applied.</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Alternatives Grid */}
                  <div className="space-y-3 pt-2 border-t border-brand-primary/5">
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-brand-charcoal/50 select-none">
                      Smarter Alternatives
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {alternativeSnacks.slice(0, 3).map((alt, idx) => {
                        const isBetterScore = alt.score > analysisResult.proteinScore;
                        const isBetterPro = alt.proteinDiff.includes('+');
                        
                        return (
                          <div key={idx} className="p-4 bg-white border border-brand-primary/10 hover:border-brand-primary/30 rounded-2xl flex flex-col justify-between hover:shadow-soft transition-all duration-300 gap-2">
                            <div>
                              <div className="flex justify-between items-start">
                                <h5 className="text-xs font-black text-brand-charcoal leading-snug">{alt.name}</h5>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-black ${isBetterScore ? 'bg-emerald-50 text-emerald-800 border border-emerald-100 animate-pulse' : 'bg-yellow-50 text-yellow-800'}`}>
                                  ★ {alt.score}
                                </span>
                              </div>
                              <span className="text-[10px] text-brand-charcoal/50 font-bold block mt-1">
                                Efficiency: {alt.efficiency} / 100 kcal
                              </span>
                            </div>
                            
                            <div className="border-t border-brand-primary/5 pt-2 mt-1 space-y-1">
                              <span className="block text-[9px] font-extrabold uppercase text-brand-charcoal/40 leading-none">Swap Benefits:</span>
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black ${isBetterPro ? 'bg-emerald-50 text-emerald-700' : 'bg-brand-secondary/35 text-brand-charcoal'}`}>
                                  {alt.proteinDiff} Protein
                                </span>
                                <span className="px-2 py-0.5 rounded bg-brand-primary/10 text-brand-primary text-[8px] font-black">
                                  {alt.calDiff}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>
              )}
            </div>

            {/* ========================================================================= */}
            {/* LAYER 3: ADVANCED MODE ACCORDION (Full Breakdown)                          */}
            {/* ========================================================================= */}
            <div className="premium-card p-0 overflow-hidden border-brand-primary/10 shadow-premium">
              <button 
                onClick={() => setIsSection3Open(prev => !prev)}
                className="w-full flex items-center justify-between p-5 text-sm font-black text-brand-charcoal hover:bg-brand-primary/5 transition-colors focus:outline-none"
              >
                <span className="flex items-center gap-2 font-outfit">
                  <span>⚙️</span> Advanced Mode & Detailed Nutrition
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-brand-charcoal/40">{isSection3Open ? 'Collapse' : 'Expand'}</span>
                  <ChevronDown className={`w-4 h-4 transform transition-transform duration-200 ${isSection3Open ? 'rotate-180' : ''}`} />
                </div>
              </button>

              {isSection3Open && (
                <div className="p-5 border-t border-brand-primary/10 space-y-6 bg-brand-cardBg/10 animate-in fade-in duration-200">
                  
                  {/* Caloric share segment */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center select-none">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70">
                        Caloric Share Distribution
                      </h4>
                      <span className="text-xs font-black text-brand-charcoal">{editableMacros.calories} kcal</span>
                    </div>

                    <div className="h-6 w-full bg-slate-100 rounded-full overflow-hidden flex select-none shadow-inner border border-brand-primary/10">
                      {analysisResult.calorieShares.protein > 0 && (
                        <div 
                          onClick={() => setSelectedMacroShare('protein')}
                          style={{ width: `${analysisResult.calorieShares.protein}%` }} 
                          className={`bg-[#4C9DB0] flex items-center justify-center transition-all cursor-pointer hover:opacity-90 hover:scale-y-110 active:scale-95 ${selectedMacroShare === 'protein' ? 'ring-2 ring-white ring-inset' : ''}`}
                        >
                          {analysisResult.calorieShares.protein > 8 && (
                            <span className="text-[10px] text-white font-black">P {analysisResult.calorieShares.protein}%</span>
                          )}
                        </div>
                      )}
                      {analysisResult.calorieShares.carbs > 0 && (
                        <div 
                          onClick={() => setSelectedMacroShare('carbs')}
                          style={{ width: `${analysisResult.calorieShares.carbs}%` }} 
                          className={`bg-[#FFEBAF] text-brand-charcoal flex items-center justify-center transition-all cursor-pointer hover:opacity-90 hover:scale-y-110 active:scale-95 border-l border-white ${selectedMacroShare === 'carbs' ? 'ring-2 ring-brand-charcoal/45 ring-inset' : ''}`}
                        >
                          {analysisResult.calorieShares.carbs > 8 && (
                            <span className="text-[10px] text-brand-charcoal font-black">C {analysisResult.calorieShares.carbs}%</span>
                          )}
                        </div>
                      )}
                      {analysisResult.calorieShares.fat > 0 && (
                        <div 
                          onClick={() => setSelectedMacroShare('fat')}
                          style={{ width: `${analysisResult.calorieShares.fat}%` }} 
                          className={`bg-red-400 flex items-center justify-center transition-all cursor-pointer hover:opacity-90 hover:scale-y-110 active:scale-95 border-l border-white ${selectedMacroShare === 'fat' ? 'ring-2 ring-white ring-inset' : ''}`}
                        >
                          {analysisResult.calorieShares.fat > 8 && (
                            <span className="text-[10px] text-white font-black">F {analysisResult.calorieShares.fat}%</span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Macro Detail panel */}
                    <div className="p-3 bg-brand-secondary/15 rounded-xl border border-brand-primary/5 min-h-[64px] flex items-center justify-center text-center">
                      {!selectedMacroShare ? (
                        <span className="text-[11px] font-bold text-brand-charcoal/50 uppercase tracking-wide">
                          💡 Click a colored segment above to inspect macro contributions
                        </span>
                      ) : selectedMacroShare === 'protein' ? (
                        <div className="text-left w-full space-y-1 animate-in fade-in duration-200">
                          <div className="flex justify-between text-xs font-black text-brand-charcoal">
                            <span>Protein Calories</span>
                            <span>{Math.round((editableMacros.protein || 0) * 4)} kcal ({analysisResult.calorieShares.protein}%)</span>
                          </div>
                          <p className="text-[10px] text-brand-charcoal/60 font-semibold leading-relaxed">
                            Contains {editableMacros.protein}g protein per serving. Protein calories support muscle synthesis and satiety with high thermic effect (TEF).
                          </p>
                        </div>
                      ) : selectedMacroShare === 'carbs' ? (
                        <div className="text-left w-full space-y-1 animate-in fade-in duration-200">
                          <div className="flex justify-between text-xs font-black text-brand-charcoal">
                            <span>Carbohydrate Calories</span>
                            <span>{Math.round((editableMacros.carbs || 0) * 4)} kcal ({analysisResult.calorieShares.carbs}%)</span>
                          </div>
                          <p className="text-[10px] text-brand-charcoal/60 font-semibold leading-relaxed">
                            Contains {editableMacros.carbs}g carbs per serving (including {editableMacros.sugar}g sugar). Provides immediate glycogen replacement but carries glycemic loads.
                          </p>
                        </div>
                      ) : (
                        <div className="text-left w-full space-y-1 animate-in fade-in duration-200">
                          <div className="flex justify-between text-xs font-black text-brand-charcoal">
                            <span>Fat Calories</span>
                            <span>{Math.round((editableMacros.fat || 0) * 9)} kcal ({analysisResult.calorieShares.fat}%)</span>
                          </div>
                          <p className="text-[10px] text-brand-charcoal/60 font-semibold leading-relaxed">
                            Contains {editableMacros.fat}g fat per serving. Fats are calorie dense (9 kcal/g) but essential for hormone synthesis. Look for healthy source lipids.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Timeline */}
                  <div className="bg-white p-5 rounded-2xl border border-brand-primary/10 select-none">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70 mb-4 font-outfit">
                      Scan Timeline
                    </h4>
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      {[
                        { label: 'Uploaded', desc: 'Label photos received' },
                        { label: 'OCR', desc: 'Text extracted via Gemini' },
                        { label: 'Extracted', desc: 'Nutritional entities mapped' },
                        { label: 'Validated', desc: 'Macro consistency verified' },
                        { label: 'Scored', desc: 'Bioavailability audit complete' }
                      ].map((step, idx) => (
                        <React.Fragment key={idx}>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-soft">
                              ✓
                            </div>
                            <div className="text-left">
                              <span className="block text-xs font-black text-brand-charcoal leading-none">{step.label}</span>
                              <span className="text-[10px] text-brand-charcoal/50 font-bold">{step.desc}</span>
                            </div>
                          </div>
                          {idx < 4 && (
                            <div className="hidden sm:block flex-1 h-0.5 bg-emerald-300 mx-2" />
                          )}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>

                  {/* Image preview lists */}
                  <div className="bg-white p-5 rounded-2xl border border-brand-primary/10 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70 font-outfit">
                        Uploaded Label Images
                      </h4>
                      <button 
                        onClick={() => setModalImageUrl(previewUrls[0])}
                        className="text-xs font-extrabold text-brand-primary hover:underline focus:outline-none"
                      >
                        View uploaded labels →
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      {previewUrls.map((url, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => setModalImageUrl(url)}
                          className="border border-brand-primary/10 bg-white p-2 rounded-xl flex items-center justify-center min-h-[100px] max-h-[100px] overflow-hidden cursor-pointer hover:border-brand-primary/35 transition-all shadow-soft group relative"
                        >
                          <img src={url} alt={`Scanned source ${idx}`} className="max-h-full max-w-full object-contain mix-blend-multiply" />
                          <div className="absolute inset-0 bg-brand-charcoal/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-bold">
                            View
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Verification Editor */}
                  <div className="bg-white p-6 rounded-2xl border border-brand-primary/10 space-y-4">
                    <div className="flex justify-between items-center select-none border-b border-brand-primary/10 pb-3">
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-charcoal/70 font-outfit">
                          Trust Mode: Verification Editor
                        </h4>
                        <p className="text-[10px] text-brand-charcoal/40 font-bold mt-0.5">
                          Confirm OCR accuracy. Edits automatically trigger real-time score re-calculation.
                        </p>
                      </div>
                      <span className="text-[10px] font-black uppercase text-brand-primary bg-brand-primary/10 px-2 py-1 rounded">
                        Reliability: {analysisResult.confidence?.overallReliability || 85}%
                      </span>
                    </div>

                    <form onSubmit={handleUpdateOverride} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Product Name */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Product Name</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('name', editableMacros.name).color}`}>
                              {getFieldStatus('name', editableMacros.name).label}
                            </span>
                          </div>
                          <input 
                            type="text" 
                            value={editableMacros.name}
                            onChange={(e) => setEditableMacros({...editableMacros, name: e.target.value})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Brand */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Brand</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('brand', editableMacros.brand).color}`}>
                              {getFieldStatus('brand', editableMacros.brand).label}
                            </span>
                          </div>
                          <input 
                            type="text" 
                            value={editableMacros.brand}
                            onChange={(e) => setEditableMacros({...editableMacros, brand: e.target.value})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Serving Size */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Serving Size</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('servingSize', editableMacros.servingSize).color}`}>
                              {getFieldStatus('servingSize', editableMacros.servingSize).label}
                            </span>
                          </div>
                          <input 
                            type="text" 
                            value={editableMacros.servingSize}
                            onChange={(e) => setEditableMacros({...editableMacros, servingSize: e.target.value})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Calories */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Calories (kcal)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('calories', editableMacros.calories).color}`}>
                              {getFieldStatus('calories', editableMacros.calories).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            value={editableMacros.calories}
                            onChange={(e) => setEditableMacros({...editableMacros, calories: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Protein */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Protein (g)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('protein', editableMacros.protein).color}`}>
                              {getFieldStatus('protein', editableMacros.protein).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            step="0.1"
                            value={editableMacros.protein}
                            onChange={(e) => setEditableMacros({...editableMacros, protein: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Carbs */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Carbs (g)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('carbs', editableMacros.carbs).color}`}>
                              {getFieldStatus('carbs', editableMacros.carbs).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            step="0.1"
                            value={editableMacros.carbs}
                            onChange={(e) => setEditableMacros({...editableMacros, carbs: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Fat */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Fat (g)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('fat', editableMacros.fat).color}`}>
                              {getFieldStatus('fat', editableMacros.fat).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            step="0.1"
                            value={editableMacros.fat}
                            onChange={(e) => setEditableMacros({...editableMacros, fat: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Fiber */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Fiber (g)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('fiber', editableMacros.fiber).color}`}>
                              {getFieldStatus('fiber', editableMacros.fiber).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            step="0.1"
                            value={editableMacros.fiber}
                            onChange={(e) => setEditableMacros({...editableMacros, fiber: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Total Sugar */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Total Sugar (g)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('sugar', editableMacros.sugar).color}`}>
                              {getFieldStatus('sugar', editableMacros.sugar).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            step="0.1"
                            value={editableMacros.sugar}
                            onChange={(e) => setEditableMacros({...editableMacros, sugar: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Added Sugar */}
                        <div className="space-y-1">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Added Sugar (g)</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('addedSugar', editableMacros.addedSugar).color}`}>
                              {getFieldStatus('addedSugar', editableMacros.addedSugar).label}
                            </span>
                          </div>
                          <input 
                            type="number" 
                            step="0.1"
                            value={editableMacros.addedSugar}
                            onChange={(e) => setEditableMacros({...editableMacros, addedSugar: Number(e.target.value)})}
                            className="w-full p-2 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold"
                          />
                        </div>

                        {/* Ingredients Text Box */}
                        <div className="space-y-1 md:col-span-2">
                          <div className="flex justify-between items-center text-[10px] font-extrabold uppercase text-brand-charcoal/60">
                            <span>Ingredients List</span>
                            <span className={`px-2 py-0.5 border rounded-md text-[8px] font-black uppercase tracking-wider ${getFieldStatus('ingredientsText', editableMacros.ingredientsText).color}`}>
                              {getFieldStatus('ingredientsText', editableMacros.ingredientsText).label}
                            </span>
                          </div>
                          <textarea 
                            rows="3"
                            value={editableMacros.ingredientsText}
                            onChange={(e) => setEditableMacros({...editableMacros, ingredientsText: e.target.value})}
                            className="w-full p-2.5 text-xs bg-white border border-brand-primary/15 rounded-lg focus:outline-none focus:border-brand-primary font-semibold resize-none animate-in fade-in"
                          />
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="btn-primary py-2.5 px-5 text-xs font-extrabold tracking-wide uppercase mt-2 w-full sm:w-auto"
                      >
                        Update & Re-calculate Score
                      </button>
                    </form>
                  </div>

                </div>
              )}
            </div>

            {/* Sticky Floating Bottom action bar */}
            {showFloatingBar && (
              <div className="fixed bottom-0 md:bottom-6 left-0 md:left-1/2 w-full md:w-auto md:-translate-x-1/2 z-40 bg-white/90 backdrop-blur-md border-t md:border border-brand-primary/20 shadow-premium py-4 px-6 md:rounded-full flex flex-row items-center justify-around md:justify-center gap-4 md:gap-6 select-none animate-in slide-in-from-bottom duration-300">
                <button 
                  onClick={() => alert('Product saved to your bookmarks!')} 
                  className="flex flex-col md:flex-row items-center gap-1 text-[10px] font-black uppercase tracking-wider text-brand-charcoal hover:text-brand-primary transition-colors focus:outline-none"
                >
                  <span className="text-sm md:text-base">♡</span> Save
                </button>
                <div className="hidden md:block w-px h-3 bg-brand-primary/25" />
                <button 
                  onClick={() => alert('Comparison view triggered!')} 
                  className="flex flex-col md:flex-row items-center gap-1 text-[10px] font-black uppercase tracking-wider text-brand-charcoal hover:text-brand-primary transition-colors focus:outline-none"
                >
                  <span className="text-sm md:text-base">⇄</span> Compare
                </button>
                <div className="hidden md:block w-px h-3 bg-brand-primary/25" />
                <button 
                  onClick={() => alert('Weekly protein log updated!')} 
                  className="flex flex-col md:flex-row items-center gap-1 text-[10px] font-black uppercase tracking-wider text-brand-charcoal hover:text-brand-primary transition-colors focus:outline-none"
                >
                  <span className="text-sm md:text-base">📈</span> Track
                </button>
                <div className="hidden md:block w-px h-3 bg-brand-primary/25" />
                <button 
                  onClick={() => alert('Copied results sharing link to clipboard!')} 
                  className="flex flex-col md:flex-row items-center gap-1 text-[10px] font-black uppercase tracking-wider text-brand-charcoal hover:text-brand-primary transition-colors focus:outline-none"
                >
                  <span className="text-sm md:text-base">↗</span> Share
                </button>
              </div>
            )}

            {/* Modal Overlay for Label viewing */}
            {modalImageUrl && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
                <div className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl p-4 shadow-premium overflow-hidden flex flex-col animate-in scale-in duration-200">
                  <button 
                    onClick={() => setModalImageUrl(null)}
                    className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-brand-charcoal/10 hover:bg-brand-charcoal/20 flex items-center justify-center text-brand-charcoal font-black transition-all focus:outline-none z-10"
                  >
                    ×
                  </button>
                  <div className="flex-1 overflow-auto flex items-center justify-center p-2">
                    <img src={modalImageUrl} alt="Full label preview" className="max-w-full max-h-[75vh] object-contain rounded-lg" />
                  </div>
                  <div className="text-center pt-2 select-none">
                    <p className="text-xs text-brand-charcoal/60 font-bold">Use this high-res view to confirm OCR accuracy and verify numbers manually.</p>
                  </div>
                </div>
              </div>
            )}

            {/* 7. Reset button at bottom of scorecard */}
            <div className="flex justify-center select-none pt-4">
              <button 
                onClick={resetAnalysis}
                className="btn-secondary px-8 py-3 text-xs uppercase font-extrabold tracking-wider flex items-center gap-2 border-brand-primary/35 text-brand-primary hover:bg-brand-primary/10"
              >
                <RefreshCw className="w-4 h-4" />
                Scan Another Product
              </button>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
