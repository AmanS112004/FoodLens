/**
 * Pipeline Service for ProteinLens
 * Processes OCR raw text and performs structured parsing, ingredient audit, scoring, and explanation generation.
 */

// Helper to extract a numeric value from text using keyword patterns
const extractNumericValue = (text, keywords) => {
  for (const kw of keywords) {
    // Matches patterns like "Protein: 12g", "Protein 12.5", "Prot. - 12", etc.
    const escapedKw = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const regex = new RegExp(`(?:${escapedKw})\\s*(?:[:\\-—•/]|\\s)\\s*(\\d+(?:[\\.,]\\d+)?)\\s*(?:g|kcal|cal|mg|%)?`, 'i');
    const match = text.match(regex);
    if (match) {
      // Replace comma with dot for decimal parse
      return parseFloat(match[1].replace(',', '.'));
    }
  }
  return null;
};

/**
 * Step 3: Structured Extraction
 * Parses the raw text into structured macro values and ingredient list using regex.
 */
const extractNutritionData = (rawText) => {
  const normalizedText = rawText.toLowerCase();

  // Keyword mappings
  const caloriesKeywords = ['calories', 'energy', 'kcal', 'energy value', 'caloric value', 'calories per serving'];
  const proteinKeywords = ['protein', 'proteins', 'prot', 'pro'];
  const carbsKeywords = ['carbohydrate', 'carbohydrates', 'carbs', 'carb', 'total carbohydrate', 'total carbohydrates'];
  const fatKeywords = ['total fat', 'fat', 'fats', 'lipid', 'lipids'];
  const fiberKeywords = ['dietary fiber', 'fiber', 'fibers', 'fibre', 'fibres', 'dietary fibre'];
  const sugarKeywords = ['total sugar', 'sugar', 'sugars', 'total sugars', 'of which sugar', 'of which sugars'];
  const addedSugarKeywords = ['added sugar', 'added sugars', 'includes added sugar', 'includes added sugars', 'of which added sugar'];

  // Extract macros
  const calories = extractNumericValue(rawText, caloriesKeywords);
  const protein = extractNumericValue(rawText, proteinKeywords);
  const carbs = extractNumericValue(rawText, carbsKeywords);
  const fat = extractNumericValue(rawText, fatKeywords);
  const fiber = extractNumericValue(rawText, fiberKeywords) || 0;
  const sugar = extractNumericValue(rawText, sugarKeywords) || 0;
  const addedSugar = extractNumericValue(rawText, addedSugarKeywords) || 0;

  // Extract Name & Brand
  let name = '';
  let brand = '';

  const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 2);
  if (lines.length > 0) {
    const nameCandidates = lines.filter(l => 
      !/nutrition|facts|serving|amount|calories|energy|fat|protein|carbohydrate|sugar|ingredients|composition|kcal|g\b|%/i.test(l)
    );
    if (nameCandidates.length > 0) {
      name = nameCandidates[0];
      if (name.length > 40) {
        name = name.substring(0, 40) + '...';
      }
      
      const words = name.split(' ');
      brand = words.length > 1 ? words[0] : name;
    }
  }

  if (!name) {
    name = 'Scanned Product';
    brand = 'Unknown Brand';
  }

  // Extract serving size
  // Looking for "serving size: 35g" or "serving size 1 bar" or "servings: 1 pouch"
  let servingSize = '1 Serving';
  const servingMatch = rawText.match(/(?:serving size|serving|servings|net wt|weight)\s*[:\-—•/]?\s*([^\n\r]+)/i);
  if (servingMatch) {
    const cleanServing = servingMatch[1].trim();
    // Keep it short
    servingSize = cleanServing.length > 25 ? cleanServing.substring(0, 25) + '...' : cleanServing;
  }

  // Extract ingredients list
  let ingredients = [];
  const ingredientsMatch = rawText.match(/(?:ingredients|composition|contains|ingredients list)\s*[:\-—•/]?\s*([\s\S]+?)(?:\.|\n\n|nutrition facts|allergens|contains milk|contains soy|store in a|$)/i);
  if (ingredientsMatch) {
    const rawIngs = ingredientsMatch[1];
    // Split by commas or semicolons, clean items
    ingredients = rawIngs
      .split(/[,;\n\r]/)
      .map(item => item.replace(/[*[\]().]/g, '').trim())
      .filter(item => item.length > 2 && !/^(and|contains|with|artificial|natural|flavour|flavor)$/i.test(item));
  }

  return {
    name,
    brand,
    servingSize,
    calories: calories !== null ? calories : undefined,
    protein: protein !== null ? protein : undefined,
    carbs: carbs !== null ? carbs : undefined,
    fat: fat !== null ? fat : undefined,
    fiber,
    sugar,
    addedSugar,
    ingredients
  };
};

/**
 * Step 4: Ingredient Parser
 * Classifies raw ingredients into categories (protein, sweetener, oil, filler).
 */
const parseIngredientsList = (ingredients) => {
  const mapIngredient = (ing) => {
    const lower = ing.toLowerCase();
    
    // Protein sources
    if (lower.includes('whey isolate') || lower.includes('whey protein isolate') || lower.includes('isolate whey')) {
      return { name: ing, category: 'protein', quality: 'high' };
    }
    if (lower.includes('whey concentrate') || lower.includes('whey protein concentrate') || lower.includes('concentrate whey') || lower.includes('whey powder')) {
      return { name: ing, category: 'protein', quality: 'high' };
    }
    if (lower.includes('milk protein') || lower.includes('casein') || lower.includes('caseinate') || lower.includes('milk solids')) {
      return { name: ing, category: 'protein', quality: 'high' };
    }
    if (lower.includes('pea protein') || lower.includes('pea isolate')) {
      return { name: ing, category: 'protein', quality: 'medium' };
    }
    if (lower.includes('soy protein') || lower.includes('soy isolate') || lower.includes('soy granules') || lower.includes('soy flakes')) {
      return { name: ing, category: 'protein', quality: 'medium' };
    }
    if (lower.includes('gelatin') || lower.includes('wheat gluten') || lower.includes('collagen')) {
      return { name: ing, category: 'protein', quality: 'low' };
    }

    // Sweeteners
    if (lower.includes('sugar') || lower.includes('sucrose') || lower.includes('glucose') || lower.includes('dextrose') || lower.includes('fructose') || lower.includes('corn syrup')) {
      return { name: ing, category: 'sweetener', type: 'added' };
    }
    if (lower.includes('sucralose') || lower.includes('maltitol') || lower.includes('stevia') || lower.includes('acesulfame') || lower.includes('erythritol') || lower.includes('ins 965')) {
      return { name: ing, category: 'sweetener', type: 'non-caloric' };
    }
    if (lower.includes('date') || lower.includes('honey') || lower.includes('maple') || lower.includes('jaggery')) {
      return { name: ing, category: 'sweetener', type: 'natural' };
    }

    // Oils / Fats
    if (lower.includes('oil') || lower.includes('fat') || lower.includes('butter') || lower.includes('lecithin') || lower.includes('palm')) {
      return { name: ing, category: 'oil' };
    }

    // Fillers / Gums
    if (lower.includes('maltodextrin') || lower.includes('starch') || lower.includes('polydextrose') || lower.includes('fiber') || lower.includes('gum') || lower.includes('cellulose')) {
      return { name: ing, category: 'filler' };
    }

    return { name: ing, category: 'other' };
  };

  return ingredients.map(mapIngredient);
};

/**
 * Step 5: Protein Source Analyzer
 * Evaluates the quality and position of protein sources in the ingredient list.
 */
const analyzeProteinSources = (parsedIngs) => {
  const proteinSources = parsedIngs.filter(i => i.category === 'protein');
  
  if (proteinSources.length === 0) {
    return {
      sourceQuality: 'poor',
      mainSource: 'None detected',
      explanation: 'No distinct protein sources found in the ingredients list.',
      scoreModifier: -20
    };
  }

  // Find where proteins appear in the original list
  const firstProteinIndex = parsedIngs.findIndex(i => i.category === 'protein');
  
  // Is it the primary ingredient?
  const isPrimary = firstProteinIndex === 0 || firstProteinIndex === 1;
  const mainSource = proteinSources[0].name;
  
  // Evaluate based on qualities
  const highQualityCount = proteinSources.filter(p => p.quality === 'high').length;
  const lowQualityCount = proteinSources.filter(p => p.quality === 'low').length;
  
  let sourceQuality = 'average';
  let explanation = '';
  let scoreModifier = 0;

  if (highQualityCount > 0 && lowQualityCount === 0) {
    sourceQuality = 'excellent';
    scoreModifier = 15;
    explanation = `Primary protein source is highly bioavailable dairy protein (${mainSource}).`;
  } else if (lowQualityCount > 0) {
    sourceQuality = 'poor';
    scoreModifier = -15;
    explanation = `Contains low biological value protein fillers like wheat gluten or gelatin.`;
  } else {
    sourceQuality = 'good';
    scoreModifier = 5;
    explanation = `Protein source comprises plant-based isolates (${mainSource}) which are moderately bioavailable.`;
  }

  // Order penalty: if protein starts very late in the list
  if (firstProteinIndex > 4) {
    scoreModifier -= 10;
    explanation += ' Protein sources appear late in the ingredient deck, suggesting low total composition.';
  } else if (isPrimary) {
    scoreModifier += 5;
    explanation += ' Protein source is listed at the top of ingredients.';
  }

  return {
    sourceQuality,
    mainSource,
    explanation,
    scoreModifier
  };
};

/**
 * Step 6: Protein Density Engine
 * Computes ratio and assigns category.
 */
const calculateProteinDensity = (protein, calories) => {
  if (!calories || !protein) {
    return { ratio: 0, category: 'poor', confidence: 0.5 };
  }

  // density = (protein / calories) * 100
  const ratio = Number(((protein / calories) * 100).toFixed(2));
  
  let category = 'poor';
  if (ratio >= 15) {
    category = 'excellent';
  } else if (ratio >= 8) {
    category = 'good';
  } else if (ratio >= 5) {
    category = 'average';
  }

  return {
    ratio,
    category,
    confidence: 0.95
  };
};

/**
 * Step 7: Ingredient Intelligence
 * Extracts positives and concerns based on ingredients and processing.
 */
const evaluateIngredientIntelligence = (parsedIngs, addedSugar, fats) => {
  const positives = [];
  const concerns = [];

  const proteins = parsedIngs.filter(i => i.category === 'protein');
  const sweeteners = parsedIngs.filter(i => i.category === 'sweetener');
  const fillers = parsedIngs.filter(i => i.category === 'filler');
  const oils = parsedIngs.filter(i => i.category === 'oil');

  // Positives logic
  if (proteins.length > 0 && parsedIngs.findIndex(i => i.category === 'protein') === 0) {
    positives.push('Protein source appears as the primary ingredient.');
  }
  
  const highQuality = proteins.filter(p => p.quality === 'high');
  if (highQuality.length > 0) {
    positives.push(`Contains high biological value proteins (${highQuality[0].name}).`);
  }

  const naturalSweeteners = sweeteners.filter(s => s.type === 'natural');
  if (naturalSweeteners.length > 0) {
    positives.push(`Uses natural sweetness inputs (${naturalSweeteners.map(s => s.name).join(', ')}).`);
  }

  if (sweeteners.filter(s => s.type === 'added').length === 0 && addedSugar === 0) {
    positives.push('Zero refined added sugars detected.');
  }

  // Concerns logic
  const lowQuality = proteins.filter(p => p.quality === 'low');
  if (lowQuality.length > 0) {
    concerns.push(`Contains low-quality protein fillers like ${lowQuality.map(p => p.name).join(', ')}.`);
  }

  const refinedSugars = sweeteners.filter(s => s.type === 'added');
  if (refinedSugars.length > 0 || addedSugar > 4) {
    concerns.push('Contains refined sugars or high glycemic syrups.');
  }

  if (fillers.length > 0) {
    concerns.push(`Contains empty carbohydrate fillers/binders like ${fillers.map(f => f.name).join(', ')}.`);
  }

  const palmOilMatches = oils.filter(o => o.name.toLowerCase().includes('palm') || o.name.toLowerCase().includes('hydrogenated'));
  if (palmOilMatches.length > 0) {
    concerns.push('Contains processed fats, palm oil, or hydrogenated vegetable fat.');
  }

  if (parsedIngs.length > 15) {
    concerns.push('Highly processed multi-ingredient configuration.');
  }

  // Fallbacks if lists are empty
  if (positives.length === 0) {
    positives.push('Provides dietary protein calories.');
  }
  if (concerns.length === 0) {
    positives.push('Extremely clean ingredient deck.');
  }

  return { positives, concerns };
};

/**
 * Step 8: Final Scoring
 * Calculates score based on density, source, and additives.
 * Returns breakdown and adjusted protein details.
 */
const calculateFinalScore = (protein, calories, densityCategory, densityRatio, sourceAnalyzer, positives, concerns, parsedIngs, addedSugar, fat, fiber) => {
  // 1. Protein Density (max 35)
  let densityScore = 2;
  if (densityRatio >= 15) {
    densityScore = 35;
  } else if (densityRatio >= 8) {
    densityScore = 22 + Math.round(((densityRatio - 8) / 7) * 12);
  } else if (densityRatio >= 5) {
    densityScore = 12 + Math.round(((densityRatio - 5) / 3) * 9);
  } else {
    densityScore = Math.max(2, Math.round((densityRatio / 5) * 11));
  }

  // 2. Source Quality (max 20)
  let sourceScore = 5;
  if (sourceAnalyzer.sourceQuality === 'excellent') {
    sourceScore = 20;
  } else if (sourceAnalyzer.sourceQuality === 'good') {
    sourceScore = 15;
  } else if (sourceAnalyzer.sourceQuality === 'average') {
    sourceScore = 10;
  }

  // 3. Processing (max 20)
  let processingScore = 20;
  const fillers = parsedIngs.filter(i => i.category === 'filler');
  const oils = parsedIngs.filter(i => i.category === 'oil');
  const nonCaloricSweeteners = parsedIngs.filter(i => i.category === 'sweetener' && i.type === 'non-caloric');
  
  processingScore -= fillers.length * 5;
  processingScore -= oils.filter(o => o.name.toLowerCase().includes('palm') || o.name.toLowerCase().includes('hydrogenated')).length * 5;
  processingScore -= nonCaloricSweeteners.length * 2;
  processingScore = Math.max(2, processingScore);

  // 4. Satiety (max 10)
  let satietyScore = 3;
  if (densityRatio >= 15) satietyScore = 7;
  else if (densityRatio >= 8) satietyScore = 5;
  
  if (fiber > 5) satietyScore += 3;
  else if (fiber > 2) satietyScore += 2;
  
  satietyScore = Math.min(10, satietyScore);

  // 5. Ingredient Quality (max 15)
  let ingredientScore = 15;
  const addedSweeteners = parsedIngs.filter(i => i.category === 'sweetener' && i.type === 'added');
  ingredientScore -= addedSweeteners.length * 4;
  ingredientScore -= Math.round(addedSugar * 1.5);
  ingredientScore = Math.max(2, ingredientScore);

  // Combine scores
  const score = densityScore + sourceScore + processingScore + satietyScore + ingredientScore;
  const proteinScore = Math.max(5, Math.min(100, score));

  // Protein Adjustment logic
  let multiplier = 1.0;
  let adjustmentReason = 'Concentrated milk/whey protein source with high relative quality';
  
  const hasLowQuality = parsedIngs.some(i => i.category === 'protein' && i.quality === 'low');
  const hasMediumQuality = parsedIngs.some(i => i.category === 'protein' && i.quality === 'medium');

  if (hasLowQuality) {
    multiplier = 0.60;
    adjustmentReason = 'Adjusted due to presence of gelatin or gluten protein sources';
  } else if (hasMediumQuality && !parsedIngs.some(i => i.category === 'protein' && i.quality === 'high')) {
    multiplier = 0.85;
    adjustmentReason = 'Adjusted for plant-based protein digestibility profile';
  }

  const adjustedProtein = Number((protein * multiplier).toFixed(1));

  // Ingredient Confidence Calculation
  const ingredientConfidence = Math.max(60, Math.min(98, 100 - (concerns.length * 6)));

  const positiveContributions = [
    { name: 'Protein Density (Yield)', value: densityScore, max: 35 },
    { name: 'Protein Source Quality', value: sourceScore, max: 20 },
    { name: 'Base Processing Budget', value: 20, max: 20 },
    { name: 'Base Satiety Budget', value: 10, max: 10 },
    { name: 'Base Ingredient Quality Budget', value: 15, max: 15 }
  ];

  const negativeDeductions = [];
  
  // Track specific deductions
  if (processingScore < 20) {
    negativeDeductions.push({
      name: 'Industrial Processing / Fillers',
      value: 20 - processingScore,
      details: 'Contains empty fillers, palm oil, or non-caloric sweeteners.'
    });
  }
  
  if (satietyScore < 10) {
    negativeDeductions.push({
      name: 'Low Satiety (Fiber/Protein deficit)',
      value: 10 - satietyScore,
      details: 'Low fiber content or moderate protein ratio reduces fullness.'
    });
  }
  
  if (ingredientScore < 15) {
    negativeDeductions.push({
      name: 'Refined Sugar / Additives',
      value: 15 - ingredientScore,
      details: 'Contains added sugar or syrups.'
    });
  }

  return {
    proteinScore,
    breakdown: {
      proteinDensity: densityScore,
      sourceQuality: sourceScore,
      processing: processingScore,
      satiety: satietyScore,
      ingredientQuality: ingredientScore
    },
    positiveContributions,
    negativeDeductions,
    adjustedProtein,
    adjustmentReason,
    ingredientConfidence
  };
};

/**
 * Step 9: Explanation Engine
 * Generates an explainable summary, list of strengths and weaknesses, and recommendation.
 */
const generateExplanation = (score, densityCategory, densityRatio, sourceAnalyzer, positives, concerns) => {
  let summary = '';
  let recommendation = '';
  const strengths = [...positives];
  const weaknesses = [...concerns];

  // Human summaries (short, natural, no AI-jargon)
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

  return {
    summary,
    strengths,
    weaknesses,
    recommendation
  };
};

// Map density ratio to relative benchmark text
const getPercentileText = (ratio) => {
  if (ratio >= 15) return 'Top 5% estimated among similar products';
  if (ratio >= 10) return 'Top 15% estimated among similar products';
  if (ratio >= 6) return 'Top 45% estimated among similar products';
  if (ratio >= 4) return 'Bottom 35% estimated among similar products';
  return 'Bottom 18% estimated among similar products';
};

/**
 * Complete Execution Pipeline
 * Runs Steps 3-9 synchronously on merged nutrition data.
 */
const executePipeline = (mergedData, ocrConfidence, fieldMappingConfidence) => {
  const name = mergedData.productName || 'Unknown Product';
  const brand = mergedData.brand || 'Unknown Brand';
  const calories = mergedData.calories;
  const protein = mergedData.protein;
  const carbs = mergedData.carbs !== null && mergedData.carbs !== undefined ? mergedData.carbs : 0;
  const fat = mergedData.fat !== null && mergedData.fat !== undefined ? mergedData.fat : 0;
  const fiber = mergedData.fiber !== null && mergedData.fiber !== undefined ? mergedData.fiber : 0;
  const sugar = mergedData.sugar !== null && mergedData.sugar !== undefined ? mergedData.sugar : 0;
  const addedSugar = mergedData.addedSugar !== null && mergedData.addedSugar !== undefined ? mergedData.addedSugar : 0;
  const ingredients = mergedData.ingredients || [];

  // Step 4: Ingredient Parser
  const parsedIngredients = parseIngredientsList(ingredients);

  // Step 5: Protein Source Analyzer
  const sourceAnalysis = analyzeProteinSources(parsedIngredients);

  // Step 6: Protein Density Engine
  const densityAnalysis = calculateProteinDensity(protein, calories);

  // Step 7: Ingredient Intelligence
  const intelligence = evaluateIngredientIntelligence(parsedIngredients, addedSugar, fat);

  // Step 8: Final Scoring
  const scoring = calculateFinalScore(
    protein,
    calories,
    densityAnalysis.category,
    densityAnalysis.ratio,
    sourceAnalysis,
    intelligence.positives,
    intelligence.concerns,
    parsedIngredients,
    addedSugar,
    fat,
    fiber
  );

  // Step 9: Explanation Engine
  const explanation = generateExplanation(
    scoring.proteinScore,
    densityAnalysis.category,
    densityAnalysis.ratio,
    sourceAnalysis,
    intelligence.positives,
    intelligence.concerns
  );

  // Calculate Calorie Share percentages
  const proteinCalories = protein * 4;
  const carbCalories = carbs * 4;
  const fatCalories = fat * 9;
  const totalCalCalc = proteinCalories + carbCalories + fatCalories || 1;

  const proteinShare = Math.round((proteinCalories / totalCalCalc) * 100);
  const carbShare = Math.round((carbCalories / totalCalCalc) * 100);
  const fatShare = Math.max(0, 100 - proteinShare - carbShare);

  const recommendationStatus = scoring.proteinScore >= 75 ? 'Suitable' : scoring.proteinScore >= 45 ? 'Situational' : 'Not Ideal';

  return {
    // Extracted raw macros for client review/correction
    extractedMacros: {
      name,
      brand,
      servingSize: mergedData.servingSize || '1 Serving',
      servingsPerContainer: mergedData.servingsPerContainer,
      calories,
      protein,
      carbs,
      fat,
      fiber,
      sugar,
      addedSugar,
      ingredients
    },
    // Scored insights
    proteinScore: scoring.proteinScore,
    recommendationStatus,
    confidence: {
      textExtraction: Math.round(ocrConfidence * 100) || 92,
      fieldMapping: Math.round(fieldMappingConfidence * 100) || 90,
      overallReliability: Math.round((ocrConfidence * 0.4 + fieldMappingConfidence * 0.4 + (scoring.ingredientConfidence / 100) * 0.2) * 100) || 85,
      // Keep old fields for backward compatibility
      ocr: Math.round(ocrConfidence * 100) || 92,
      ingredient: scoring.ingredientConfidence || 81
    },
    scoreBreakdown: {
      proteinDensity: scoring.breakdown.proteinDensity,
      sourceQuality: scoring.breakdown.sourceQuality,
      processing: scoring.breakdown.processing,
      satiety: scoring.breakdown.satiety,
      ingredientQuality: scoring.breakdown.ingredientQuality
    },
    scoreDeductions: {
      positives: scoring.positiveContributions,
      negatives: scoring.negativeDeductions
    },
    proteinDensity: {
      ratio: densityAnalysis.ratio,
      category: densityAnalysis.category,
      efficiencyGramsPer100Kcal: Number(densityAnalysis.ratio.toFixed(1)),
      percentileText: getPercentileText(densityAnalysis.ratio)
    },
    proteinAdjustment: {
      detected: protein,
      adjusted: scoring.adjustedProtein,
      reason: scoring.adjustmentReason
    },
    calorieShares: {
      protein: proteinShare,
      carbs: carbShare,
      fat: fatShare
    },
    sourceAnalysis: {
      sourceQuality: sourceAnalysis.sourceQuality,
      mainSource: sourceAnalysis.mainSource,
      explanation: sourceAnalysis.explanation
    },
    intelligence: {
      positives: intelligence.positives,
      concerns: intelligence.concerns
    },
    explanation: {
      summary: explanation.summary,
      strengths: explanation.strengths,
      weaknesses: explanation.weaknesses,
      recommendation: explanation.recommendation
    }
  };
};

module.exports = { executePipeline };

