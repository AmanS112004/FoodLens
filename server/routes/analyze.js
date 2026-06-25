const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { runOcrOnImage } = require('../services/ocrService');
const { executePipeline } = require('../services/pipelineService');
const Product = require('../models/Product');
const Scan = require('../models/Scan');
const mockDb = require('../services/mockDbService');
const { getDbMode } = require('../config/db');


// Configure Multer for temporary storage
const uploadDir = path.join(__dirname, '../uploads/temp');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `upload-${Date.now()}-${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  console.log(`[Multer Filter] Received file: ${file.originalname}, mimetype: ${file.mimetype}`);
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  // Extension fallback check
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

  if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file format (${file.mimetype}). Please upload JPG, JPEG, PNG, or WEBP images.`), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB per file limit
});

// @route   POST /api/analyze
// @desc    Upload up to 3 product images and run combined OCR & scoring analysis pipeline
// @access  Public
router.post('/', upload.array('images', 3), async (req, res) => {
  const files = req.files || (req.file ? [req.file] : []);
  
  if (files.length === 0) {
    return res.status(400).json({ msg: 'Please provide at least one image file under the form field "images"' });
  }

  console.log(`[Step 1] Received ${files.length} image files for combined processing.`);

  try {
    const ocrResults = [];
    const processedFilesMetadata = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      console.log(`[Step 1.${i + 1}] Processing ${file.originalname} (${file.size} bytes)...`);
      
      let imageBuffer = fs.readFileSync(file.path);
      let compressedSize = file.size;
      let mimeTypeToSend = file.mimetype;

      // In-memory compression to prevent file locks
      try {
        const sharp = require('sharp');
        imageBuffer = await sharp(imageBuffer)
          .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
          .jpeg({ quality: 80 })
          .toBuffer();
        
        compressedSize = imageBuffer.length;
        mimeTypeToSend = 'image/jpeg'; // Convert mimetype context since sharp outputted JPEG
      } catch (sharpErr) {
        console.warn(`⚠️ Compression failed for ${file.originalname}:`, sharpErr.message);
      }

      // OCR Extraction using Gemini 2.5 Flash
      console.log(`[Step 2.${i + 1}] Sending ${file.originalname} buffer to Gemini API...`);
      const ocrResult = await runOcrOnImage(imageBuffer, mimeTypeToSend);
      console.log(`[Step 2.${i + 1}] OCR Done. Confidence: ${ocrResult.confidence}.`);

      if (ocrResult.parsedData) {
        ocrResults.push(ocrResult);
      }

      processedFilesMetadata.push({
        filename: file.originalname,
        originalSize: file.size,
        compressedSize
      });
    }

    const validResults = ocrResults.filter(r => r.parsedData);
    if (validResults.length === 0) {
      return res.status(422).json({
        success: false,
        msg: 'The OCR system was unable to extract legible text from any of the uploaded images. Please ensure the photos are clear.',
        confidence: 0
      });
    }

    // Merge parsed JSON fields from all 1-3 uploaded label photos
    const firstNonNull = (key) => {
      for (const res of validResults) {
        const val = res.parsedData[key];
        if (val !== undefined && val !== null && val !== '') {
          return val;
        }
      }
      return null;
    };

    let productName = firstNonNull('productName');
    let brand = firstNonNull('brand');
    
    // Null defaults
    if (!productName) productName = 'Unknown Product';
    if (!brand) brand = 'Unknown Brand';

    const servingSize = firstNonNull('servingSize') || '1 Serving';
    const servingsPerContainer = firstNonNull('servingsPerContainer');
    const calories = firstNonNull('calories');
    const protein = firstNonNull('protein');
    const carbs = firstNonNull('carbs');
    const sugar = firstNonNull('sugar');
    const addedSugar = firstNonNull('addedSugar');
    const fat = firstNonNull('fat');
    const fiber = firstNonNull('fiber');
    const cholesterol = firstNonNull('cholesterol');

    // Select longest ingredients array
    let ingredients = [];
    let longestIngsLen = -1;
    for (const res of validResults) {
      const ings = res.parsedData.ingredients;
      if (Array.isArray(ings) && ings.length > longestIngsLen) {
        ingredients = ings;
        longestIngsLen = ings.length;
      }
    }

    // Text Extraction Confidence (average of confidence values)
    const avgTextExtractionConfidence = Number(
      (validResults.reduce((acc, curr) => acc + (curr.parsedData.textExtractionConfidence || curr.confidence || 0.95), 0) / validResults.length).toFixed(2)
    );

    // Field Mapping Confidence (average of confidence values)
    let avgFieldMappingConfidence = Number(
      (validResults.reduce((acc, curr) => acc + (curr.parsedData.fieldMappingConfidence || 0.95), 0) / validResults.length).toFixed(2)
    );

    // Combine rawText
    const combinedRawText = validResults.map(r => r.parsedData.rawText || r.rawText || '').filter(Boolean).join('\n\n');

    // Check if core macros are completely missing or unparseable
    if (protein === null || calories === null || isNaN(protein) || isNaN(calories)) {
      return res.status(422).json({
        success: false,
        msg: 'Label unreadable. Please upload a clearer image containing calories and protein.',
        unreadable: true
      });
    }

    // Macro Consistency Check
    let macroInconsistency = false;
    const proteinCalories = protein * 4;
    if (proteinCalories > calories) {
      macroInconsistency = true;
    }
    
    const calcCarbs = carbs || 0;
    const calcFat = fat || 0;
    const totalCalCalc = (protein * 4) + (calcCarbs * 4) + (calcFat * 9);
    if (totalCalCalc > calories * 1.5) {
      macroInconsistency = true;
    }

    if (macroInconsistency) {
      avgFieldMappingConfidence = Number((avgFieldMappingConfidence * 0.5).toFixed(2));
    }

    const mergedData = {
      productName,
      brand,
      servingSize,
      servingsPerContainer,
      calories,
      protein,
      carbs,
      sugar,
      addedSugar,
      fat,
      fiber,
      cholesterol,
      ingredients,
      rawText: combinedRawText
    };

    console.log('[Steps 3-9] Running unified nutrition extraction and scoring pipeline on merged data...');
    const pipelineData = executePipeline(mergedData, avgTextExtractionConfidence, avgFieldMappingConfidence);
    console.log(`[Pipeline] Unified Complete. Score: ${pipelineData.proteinScore}. Verdict: ${pipelineData.proteinDensity.category}`);

    // Save to Database
    const isMock = getDbMode();
    const uniqueId = `prod-${Date.now()}`;
    const verdictLabel = pipelineData.proteinScore >= 85 ? 'Excellent' : 
                         pipelineData.proteinScore >= 70 ? 'Good' : 
                         pipelineData.proteinScore >= 50 ? 'Average' : 'Avoid';
                         
    const productPayload = {
      id: uniqueId,
      name: productName,
      brand: brand,
      calories: calories || 0,
      protein: protein || 0,
      carbs: carbs || 0,
      fat: fat || 0,
      servingSize: servingSize || '1 Serving',
      proteinDensity: pipelineData.proteinDensity.ratio,
      proteinScore: pipelineData.proteinScore,
      verdict: verdictLabel,
      fullAnalysis: pipelineData
    };

    try {
      if (isMock) {
        await mockDb.createProduct(productPayload);
        await mockDb.createScan({
          userId: 'anonymous',
          productId: uniqueId,
          productName: productName,
          brand: brand,
          proteinScore: pipelineData.proteinScore,
          verdict: verdictLabel
        });
      } else {
        const productObj = new Product(productPayload);
        await productObj.save();
        
        const scanObj = new Scan({
          userId: 'anonymous',
          productId: uniqueId,
          productName: productName,
          brand: brand,
          proteinScore: pipelineData.proteinScore,
          verdict: verdictLabel
        });
        await scanObj.save();
      }
      console.log(`[Database] Successfully persisted product scan with ID: ${uniqueId}`);
    } catch (saveErr) {
      console.warn('⚠️ Non-blocking database save failed:', saveErr.message);
    }

    // Return combined response
    return res.json({
      success: true,
      id: uniqueId,
      analysis_id: uniqueId,
      metadata: {
        processedFiles: processedFilesMetadata,
        uploadedAt: new Date().toISOString(),
        macroInconsistency
      },
      ...pipelineData
    });

  } catch (err) {
    console.error('❌ Combined pipeline failure:', err.message);
    
    // Check if the error message matches standard client-side image issues
    const isClientFormatError = 
      err.message.includes('not a valid') || 
      err.message.includes('corrupted') || 
      err.message.includes('unsupported') || 
      err.message.includes('size') || 
      err.message.includes('format');

    return res.status(isClientFormatError ? 400 : 500).json({
      msg: isClientFormatError ? `Image error: ${err.message}` : 'Server error during label analysis. Please try a different photo.',
      error: err.message
    });
  } finally {
    // Clean up all temporary files
    for (const file of files) {
      try {
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
          console.log('[Cleanup] Removed temporary file:', path.basename(file.path));
        }
      } catch (cleanupErr) {
        console.warn('⚠️ Cleanup error:', cleanupErr.message);
      }
    }
  }
});

module.exports = router;
