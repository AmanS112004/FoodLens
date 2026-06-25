const fs = require('fs');
const { runOcrOnImage } = require('./services/ocrService');
require('dotenv').config();

async function testOcr() {
  const imgPath = 'c:\\Users\\aman1\\Documents\\FoodLens\\new_nutrition_facts.png';
  if (!fs.existsSync(imgPath)) {
    console.error('Image not found');
    return;
  }
  const buffer = fs.readFileSync(imgPath);
  console.log('Running OCR on sample_label.png...');
  const result = await runOcrOnImage(buffer, 'image/png');
  console.log('OCR Confidence:', result.confidence);
  console.log('--- Raw OCR Text Start ---');
  console.log(result.rawText);
  console.log('--- Raw OCR Text End ---');
}

testOcr();
