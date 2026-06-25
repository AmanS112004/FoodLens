const fs = require('fs');
require('dotenv').config();

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('No GEMINI_API_KEY found in .env');
    return;
  }

  const imgPath = 'c:\\Users\\aman1\\Documents\\FoodLens\\new_nutrition_facts.png';
  if (!fs.existsSync(imgPath)) {
    console.error('Image not found');
    return;
  }

  const fileBuffer = fs.readFileSync(imgPath);
  const base64Data = fileBuffer.toString('base64');

  const prompt = `
  Analyze this nutrition facts label image. Extract the following fields as JSON. If a field is missing, set it to null. If a field cannot be identified with high confidence, set it to null instead of guessing.

  Required fields:
  - productName (Only if a specific title is explicitly written, otherwise null)
  - brand (Only if brand name is explicitly written, otherwise null)
  - servingSize (e.g., "36g" or "1 bar")
  - servingsPerContainer (number or null)
  - calories (number in kcal)
  - protein (number in grams)
  - carbs (number in grams)
  - sugar (number in grams)
  - addedSugar (number in grams)
  - fat (number in grams)
  - fiber (number in grams)
  - cholesterol (number in mg or null)
  - ingredients (array of strings extracted from ingredients deck, if present)
  - textExtractionConfidence (estimated OCR quality between 0.0 and 1.0)
  - fieldMappingConfidence (estimated field matching certainty between 0.0 and 1.0)
  - rawText (all visible text transcribed in order)

  Return ONLY a valid JSON object matching this schema. No markdown formatting, no code block backticks.
  `;

  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Data
            }
          }
        ]
      }
    ],
    generationConfig: {
      responseMimeType: "application/json"
    }
  };

  try {
    console.log('Sending request to Gemini API...');
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    console.log('Response Status:', response.status);
    const json = await response.json();
    if (json.candidates && json.candidates[0].content.parts[0].text) {
      console.log('--- Response Text ---');
      console.log(json.candidates[0].content.parts[0].text);
    } else {
      console.log('Gemini API Response:', JSON.stringify(json, null, 2));
    }
  } catch (error) {
    console.error('Gemini API call failed:', error);
  }
}

testGemini();
