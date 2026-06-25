/**
 * ProteinLens Analysis Service
 * Implements the core scoring algorithm for evaluating protein quality.
 */

function analyzeProduct({ name, brand, calories, protein, carbs, fat, servingSize, ingredientsText, cost }) {
  // Convert inputs to numbers
  const cals = Number(calories) || 1;
  const prot = Number(protein) || 0;
  const carb = Number(carbs) || 0;
  const f = Number(fat) || 0;
  const price = Number(cost) || 0;

  // 1. Calculate Protein Density (percentage of calories derived from protein)
  // Protein is 4 kcal/gram
  const proteinCalories = prot * 4;
  const proteinDensity = Math.min(100, Math.round((proteinCalories / cals) * 100));

  // 2. Estimate cost efficiency (cost per gram of protein)
  // Let's assume serving size or package price logic.
  // If price is supplied, we calculate cost-per-protein. 
  // Standard scale: cost per serving / grams of protein.
  const costPerProtein = prot > 0 ? Number((price / prot).toFixed(2)) : 0;

  // 3. Scan Ingredients text for flags
  const ingredients = (ingredientsText || '').toLowerCase();
  
  const fillers = [];
  if (ingredients.includes('maltodextrin')) fillers.push('Maltodextrin');
  if (ingredients.includes('liquid glucose') || ingredients.includes('glucose syrup')) fillers.push('Liquid Glucose');
  if (ingredients.includes('dextrose')) fillers.push('Dextrose');
  if (ingredients.includes('soy flakes') || ingredients.includes('wheat gluten') || ingredients.includes('wheat flakes')) {
    fillers.push('Plant/Soy Flakes (Filler Grain)');
  }
  if (ingredients.includes('starch') || ingredients.includes('corn starch')) fillers.push('Starch');
  if (ingredients.includes('palm oil') || ingredients.includes('hydrogenated vegetable oil')) fillers.push('Palm Oil / Trans Fats');

  const artificialSweeteners = [];
  if (ingredients.includes('sucralose')) artificialSweeteners.push('Sucralose');
  if (ingredients.includes('acesulfame potassium') || ingredients.includes('acesulfame k')) artificialSweeteners.push('Acesulfame Potassium');
  if (ingredients.includes('aspartame')) artificialSweeteners.push('Aspartame');
  if (ingredients.includes('stevia') || ingredients.includes('steviol')) artificialSweeteners.push('Stevia (Natural Sweetener)');
  if (ingredients.includes('erythritol') || ingredients.includes('maltitol') || ingredients.includes('sorbitol')) {
    artificialSweeteners.push('Sugar Alcohol');
  }

  // Determine added sugars
  let addedSugars = 0;
  if (ingredients.includes('sugar') || ingredients.includes('sucrose')) addedSugars += 5;
  if (ingredients.includes('syrup') || ingredients.includes('honey')) addedSugars += 4;
  if (ingredients.includes('liquid glucose')) addedSugars += 6;

  // 4. Source Quality Evaluation
  let sourceQuality = 'Unknown protein source.';
  let sourceScoreAdjust = 0;
  
  if (ingredients.includes('whey protein isolate') || ingredients.includes('whey isolate')) {
    sourceQuality = 'Premium Whey Protein Isolate. Highly bioavailable, fast absorption.';
    sourceScoreAdjust = 15;
  } else if (ingredients.includes('whey protein concentrate') || ingredients.includes('whey concentrate') || ingredients.includes('hydrolyzed whey')) {
    sourceQuality = 'Good Whey Protein Concentrate. Balanced absorption, highly bioavailable.';
    sourceScoreAdjust = 10;
  } else if (ingredients.includes('milk protein concentrate') || ingredients.includes('micellar casein') || ingredients.includes('casein')) {
    sourceQuality = 'High-quality Milk Protein/Casein. Excellent slow-digesting protein.';
    sourceScoreAdjust = 10;
  } else if (ingredients.includes('pea protein') || ingredients.includes('brown rice protein')) {
    sourceQuality = 'Plant-based (Pea/Rice) protein. Good vegan alternative, complete amino profile when blended.';
    sourceScoreAdjust = 5;
  } else if (ingredients.includes('soy protein isolate') || ingredients.includes('soy isolate')) {
    sourceQuality = 'Soy Protein Isolate. Decent digestability, complete protein but contains soy phytoestrogens.';
    sourceScoreAdjust = 3;
  } else if (ingredients.includes('soy flakes') || ingredients.includes('wheat gluten') || ingredients.includes('gelatin')) {
    sourceQuality = 'Low-quality protein fillers (Soy flakes/Gluten). Low biological value and poor amino profile.';
    sourceScoreAdjust = -15;
  }

  // 5. Processing Level estimation
  let processingLevel = 'Processed';
  if (fillers.length >= 2 || ingredients.includes('artificial flavor') || ingredients.includes('preservative')) {
    processingLevel = 'Ultra Processed';
  } else if (fillers.length === 0 && artificialSweeteners.length <= 1 && addedSugars === 0) {
    processingLevel = 'Minimal';
  }

  // 6. Calculate Protein Score (Base = Protein Density)
  // Higher protein density -> Higher starting score
  let baseScore = 0;
  if (proteinDensity >= 75) {
    baseScore = 85 + ((proteinDensity - 75) / 25) * 15; // 85 to 100
  } else if (proteinDensity >= 50) {
    baseScore = 70 + ((proteinDensity - 50) / 25) * 15; // 70 to 85
  } else if (proteinDensity >= 30) {
    baseScore = 50 + ((proteinDensity - 30) / 20) * 20; // 50 to 70
  } else if (proteinDensity >= 15) {
    baseScore = 30 + ((proteinDensity - 15) / 15) * 20; // 30 to 50
  } else {
    baseScore = 10 + (proteinDensity / 15) * 20; // 10 to 30
  }

  // Apply modifiers
  let score = baseScore + sourceScoreAdjust;
  
  // Penalize fillers
  score -= (fillers.length * 12);
  
  // Penalize added sugars
  if (addedSugars > 0) {
    score -= (addedSugars * 2 + 5);
  }

  // Penalize ultra-processing
  if (processingLevel === 'Ultra Processed') {
    score -= 10;
  }

  // Constrain score between 10 and 100
  score = Math.max(10, Math.min(100, Math.round(score)));

  // 7. Determine Verdict
  let verdict = 'Average';
  if (score >= 85) {
    verdict = 'Excellent';
  } else if (score >= 70) {
    verdict = 'Good';
  } else if (score >= 50) {
    verdict = 'Average';
  } else if (score >= 35) {
    verdict = addedSugars > 5 ? 'Average - High Sugar' : 'Average';
  } else {
    verdict = 'Avoid';
  }

  // 8. Construct Ingredient Quality Description
  let ingredientQuality = 'Fairly clean label.';
  if (fillers.length > 0) {
    ingredientQuality = `Contains fillers like ${fillers.join(', ')}. Avoid if digestive comfort is priority.`;
  } else if (addedSugars > 0) {
    ingredientQuality = 'Contains added sugars/syrups. Decreases protein-to-calorie efficiency.';
  } else if (artificialSweeteners.length > 0) {
    ingredientQuality = `Sugar-free. Contains artificial sweeteners (${artificialSweeteners.join(', ')}).`;
  } else {
    ingredientQuality = 'Excellent, clean, whole food ingredients.';
  }

  // 9. Classify categories
  const categories = [];
  if (score >= 70) categories.push('High Protein');
  if (score < 40 && fillers.length > 0) categories.push('Fake Protein');
  if (score >= 80 && carb <= 5 && f <= 3) categories.push('Cutting Friendly');
  if (prot >= 15 && cals >= 220) categories.push('Bulking');
  if (costPerProtein > 0 && costPerProtein <= 0.12) categories.push('Budget');
  if (processingLevel === 'Ultra Processed') categories.push('Ultra Processed');

  // Explanation text
  let explanation = '';
  if (verdict === 'Excellent') {
    explanation = `${name} offers exceptional protein concentration. Over ${proteinDensity}% of its total energy is derived from pure protein, featuring high-quality biological sources with virtually zero carbohydrate fillers or added sugars.`;
  } else if (verdict === 'Good') {
    explanation = `A solid choice. While it contains minor additives or flavorings, the primary caloric driver is clean protein. Perfect for everyday nutrition.`;
  } else if (verdict === 'Average' || verdict === 'Average - High Sugar') {
    explanation = `Contains decent protein content, but is offset by moderate carbohydrate counts, sugar binders, or caloric bulk. Consider cleaner alternatives to save calories.`;
  } else {
    explanation = `Deceptive label. The protein source is low-quality or heavily diluted with carbohydrate starches like maltodextrin. You are paying premium protein rates for cheap filler calories.`;
  }

  return {
    proteinDensity,
    costPerProtein,
    proteinScore: score,
    verdict,
    sourceQuality,
    ingredientQuality,
    processingLevel,
    addedSugars,
    fillers,
    artificialSweeteners,
    categories,
    explanation
  };
}

module.exports = { analyzeProduct };
