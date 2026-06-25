const bcrypt = require('bcryptjs');

// Prepopulated products
const initialProducts = [
  {
    id: 'prod-1',
    name: 'Optimum Nutrition Gold Standard 100% Whey',
    brand: 'Optimum Nutrition',
    image: 'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?w=400&q=80',
    calories: 120,
    protein: 24,
    carbs: 3,
    fat: 1.5,
    servingSize: '30.4g',
    proteinDensity: 79, // % of calories from protein
    costPerProtein: 0.12, // USD/INR relative per gram of protein
    proteinScore: 94,
    verdict: 'Excellent',
    sourceQuality: 'Whey Protein Isolate (Primary), Concentrate, and Peptides. Outstanding bioavailability.',
    ingredientQuality: 'Clean. Contains lecithin and minimal sweeteners (Acesulfame Potassium, Sucralose). No fillers.',
    processingLevel: 'Minimal-to-Moderate (Filtration)',
    addedSugars: 0,
    fillers: [],
    artificialSweeteners: ['Sucralose', 'Acesulfame Potassium'],
    categories: ['High Protein', 'Cutting Friendly', 'Bulking'],
    explanation: 'Highly filtered whey isolate is the primary source. Exceptionally low carb/fat profile. The industry benchmark for pure protein yield.',
    alternatives: ['prod-4', 'prod-5']
  },
  {
    id: 'prod-2',
    name: 'MuscleBlaze High Protein Muesli',
    brand: 'MuscleBlaze',
    image: 'https://images.unsplash.com/photo-1586444248902-2f64eddc13df?w=400&q=80',
    calories: 196,
    protein: 10,
    carbs: 27,
    fat: 5.5,
    servingSize: '50g',
    proteinDensity: 20,
    costPerProtein: 0.35,
    proteinScore: 42,
    verdict: 'Average - High Sugar',
    sourceQuality: 'Soy Flakes and wheat flakes. Lower amino profile compared to dairy proteins.',
    ingredientQuality: 'Contains sugar, liquid glucose, and maltodextrin (fillers). High glycemic index.',
    processingLevel: 'Ultra Processed',
    addedSugars: 7.5,
    fillers: ['Maltodextrin', 'Liquid Glucose'],
    artificialSweeteners: [],
    categories: ['Fake Protein', 'Ultra Processed'],
    explanation: 'Marketed as a high protein breakfast, but 55% of its calories come from carbs, including added glucose and sugars. Low protein-to-calorie ratio.',
    alternatives: ['prod-4', 'prod-7']
  },
  {
    id: 'prod-3',
    name: 'YogaBar 20g Protein Bar (Choco Almond)',
    brand: 'YogaBar',
    image: 'https://images.unsplash.com/photo-1607349913338-fca6f7fc42d0?w=400&q=80',
    calories: 272,
    protein: 20,
    carbs: 24,
    fat: 10.5,
    servingSize: '70g',
    proteinDensity: 29,
    costPerProtein: 0.22,
    proteinScore: 61,
    verdict: 'Average',
    sourceQuality: 'Whey Concentrate, Soy Isolate, and Almonds. Decent blend.',
    ingredientQuality: 'Contains date syrup and honey for sweetness, but also uses prebiotic fiber which can cause bloating.',
    processingLevel: 'Processed',
    addedSugars: 5,
    fillers: ['Soy nuggets'],
    artificialSweeteners: [],
    categories: ['Bulking', 'Budget'],
    explanation: 'Good absolute protein (20g), but carries relatively high calories and fats. Suitable for clean bulking, but inefficient for strict fat loss.',
    alternatives: ['prod-1', 'prod-4']
  },
  {
    id: 'prod-4',
    name: 'Amul High Protein Lassi',
    brand: 'Amul',
    image: 'https://images.unsplash.com/photo-1571115177098-24ec420951d5?w=400&q=80',
    calories: 108,
    protein: 15,
    carbs: 12,
    fat: 0,
    servingSize: '200ml',
    proteinDensity: 55,
    costPerProtein: 0.08,
    proteinScore: 89,
    verdict: 'Good',
    sourceQuality: 'Milk Solids, concentrated milk protein. Extremely bioavailable whey and casein.',
    ingredientQuality: 'Clean label. No added sugar or artificial sweeteners. Uses minor stevia.',
    processingLevel: 'Minimal',
    addedSugars: 0,
    fillers: [],
    artificialSweeteners: ['Stevia'],
    categories: ['High Protein', 'Cutting Friendly', 'Budget'],
    explanation: 'Incredible value and macronutrient profile. Provides 15g protein for just 108 calories with zero fat, at an unmatched budget price point.',
    alternatives: ['prod-1', 'prod-5']
  },
  {
    id: 'prod-5',
    name: 'MyProtein Impact Whey Isolate',
    brand: 'MyProtein',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=400&q=80',
    calories: 93,
    protein: 23,
    carbs: 0.6,
    fat: 0.1,
    servingSize: '25g',
    proteinDensity: 98,
    costPerProtein: 0.14,
    proteinScore: 97,
    verdict: 'Excellent',
    sourceQuality: 'Premium Cross-Flow Microfiltered Whey Isolate. Highest absorption rate.',
    ingredientQuality: 'Ultra-minimal ingredients: whey protein isolate, lecithin emulsifier, flavor, sucralose.',
    processingLevel: 'Minimal-to-Moderate',
    addedSugars: 0,
    fillers: [],
    artificialSweeteners: ['Sucralose'],
    categories: ['High Protein', 'Cutting Friendly'],
    explanation: 'Virtually zero carbs and zero fat. A pure isolate designed for maximum protein delivery per calorie.',
    alternatives: ['prod-1']
  },
  {
    id: 'prod-6',
    name: 'Ultra Pro Mass Gainer Plus',
    brand: 'Apex Nutrition',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&q=80',
    calories: 1250,
    protein: 26,
    carbs: 252,
    fat: 4.5,
    servingSize: '334g',
    proteinDensity: 8,
    costPerProtein: 0.48,
    proteinScore: 16,
    verdict: 'Avoid',
    sourceQuality: 'Low-quality whey concentrate blended with heavy soy powders.',
    ingredientQuality: 'Main ingredient is Maltodextrin (a cheap starch filler). Loaded with 40g added sugars per serving.',
    processingLevel: 'Ultra Processed',
    addedSugars: 40,
    fillers: ['Maltodextrin', 'Soy Powder', 'Starch'],
    artificialSweeteners: ['Acesulfame Potassium'],
    categories: ['Fake Protein', 'Ultra Processed'],
    explanation: 'Often marketed as a protein solution for bulking, but is overwhelmingly comprised of simple sugars and cheap carbohydrate fillers. Negligible real protein efficiency.',
    alternatives: ['prod-1', 'prod-3']
  },
  {
    id: 'prod-7',
    name: 'High Protein Greek Yogurt (Plain)',
    brand: 'Epigamia',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400&q=80',
    calories: 85,
    protein: 10,
    carbs: 4,
    fat: 3,
    servingSize: '90g',
    proteinDensity: 47,
    costPerProtein: 0.18,
    proteinScore: 85,
    verdict: 'Good',
    sourceQuality: 'Cultured milk solids. High in natural casein.',
    ingredientQuality: '100% clean. Just double-strained milk and live active cultures. Zero added sugars or thickeners.',
    processingLevel: 'Minimal',
    addedSugars: 0,
    fillers: [],
    artificialSweeteners: [],
    categories: ['High Protein', 'Cutting Friendly', 'Budget'],
    explanation: 'Double-strained greek yogurt provides an excellent source of slow-digesting casein protein, with no artificial ingredients.',
    alternatives: ['prod-4']
  },
  {
    id: 'prod-8',
    name: 'Phab Chocolate Brownie Protein Bar',
    brand: 'Phab',
    image: 'https://images.unsplash.com/photo-1607349913338-fca6f7fc42d0?w=400&q=80',
    calories: 133,
    protein: 11.3,
    carbs: 14.9,
    fat: 4.1,
    servingSize: '35g',
    proteinDensity: 34,
    costPerProtein: 0.18,
    proteinScore: 54,
    verdict: 'Average',
    sourceQuality: 'Whey Protein Isolate and Pea Protein Isolate. Decent blend.',
    ingredientQuality: 'Contains Arabian Date Paste (natural sugar) and Sugarfree Milk Chocolate (INS 965 with maltitol sweetener). No maltodextrin.',
    processingLevel: 'Processed',
    addedSugars: 4.6,
    fillers: [],
    artificialSweeteners: ['Maltitol (INS 965)'],
    categories: ['High Protein', 'Bulking'],
    explanation: 'Provides 11.3g protein per serving. Caloric efficiency is moderate due to date paste sugars and chocolate fats. Decent snack alternative.',
    alternatives: ['prod-1', 'prod-4']
  }
];

class MockDb {
  constructor() {
    this.users = [];
    this.products = [...initialProducts];
    this.scans = [];
    this.comments = [
      { id: 'c-1', productId: 'prod-1', username: 'arnold_lifts', rating: 5, text: 'Awesome purity, digestability is great.', date: '2026-06-18' },
      { id: 'c-2', productId: 'prod-2', username: 'clean_eater', rating: 2, text: 'This is basically candy. Avoid if you are cutting.', date: '2026-06-20' },
      { id: 'c-3', productId: 'prod-4', username: 'budget_fit', rating: 5, text: 'Best protein source per rupee in India. Highly recommend.', date: '2026-06-21' }
    ];
  }

  // Users CRUD
  async findUserByEmail(email) {
    return this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  async findUserById(id) {
    const user = this.users.find(u => u.id === id);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async createUser(userData) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    const newUser = {
      id: `user-${Date.now()}`,
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      savedProducts: [],
      createdAt: new Date()
    };
    this.users.push(newUser);
    const { password, ...safeUser } = newUser;
    return safeUser;
  }

  async saveUserSavedProducts(userId, savedProducts) {
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      this.users[userIndex].savedProducts = savedProducts;
      return true;
    }
    return false;
  }

  // Products CRUD
  async getProducts() {
    return this.products;
  }

  async getProductById(id) {
    return this.products.find(p => p.id === id);
  }

  async createProduct(productData) {
    const newProduct = {
      id: `prod-${Date.now()}`,
      ...productData,
      reviewsCount: 0,
      rating: 0
    };
    this.products.push(newProduct);
    return newProduct;
  }

  // Scans CRUD
  async getScansByUser(userId) {
    return this.scans.filter(s => s.userId === userId || s.userId === 'anonymous');
  }

  async createScan(scanData) {
    const newScan = {
      id: `scan-${Date.now()}`,
      date: new Date(),
      ...scanData
    };
    this.scans.push(newScan);
    return newScan;
  }

  // Comments/Reviews
  async getCommentsByProduct(productId) {
    return this.comments.filter(c => c.productId === productId);
  }

  async createComment(commentData) {
    const newComment = {
      id: `c-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      ...commentData
    };
    this.comments.push(newComment);
    return newComment;
  }
}

const mockDbInstance = new MockDb();
module.exports = mockDbInstance;
