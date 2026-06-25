const https = require('https');

/**
 * Gemini Label Extraction Service
 * Uses the provided Gemini API Key to run multi-modal analysis on food product images.
 */
const extractLabelWithGemini = (base64Image, mimeType = 'image/png') => {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return reject(new Error('No GEMINI_API_KEY environment variable provided'));
    }

    // Strip base64 headers if present
    const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');

    const promptText = `
      You are a precise nutrition label text extractor. Analyze this food product label, nutrition facts table, or packaging image.
      Extract the exact details on the spot. Return ONLY a valid JSON object matching this schema:
      {
        "name": "Exact Product name (e.g. Chocolate Brownie Protein Bar)",
        "brand": "Brand name (e.g. Phab)",
        "calories": 133, (numeric energy value per serving in kcal)
        "protein": 11.3, (numeric protein grams per serving)
        "carbs": 14.9, (numeric carbohydrate grams per serving)
        "fat": 4.1, (numeric total fat grams per serving)
        "servingSize": "35g", (string description of serving size)
        "ingredientsText": "Whey Protein Isolate, Pea Protein Isolate, Soy Granules, Arabian Date Paste, Sugarfree Milk Chocolate (INS 965), Edible Vegetable Fat, Milk Solids, Cocoa Solids..." (extract the complete comma-separated ingredients list)
      }
      
      CRITICAL INSTRUCTIONS:
      1. Ensure all nutrient values (calories, protein, carbs, fat) are strictly numeric floats or integers. If not found, estimate logically.
      2. Return ONLY the JSON object. Do not wrap it in markdown code blocks like \`\`\`json. Return pure raw JSON string.
    `;

    const requestBody = JSON.stringify({
      contents: [{
        parts: [
          { text: promptText },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          }
        ]
      }],
      generationConfig: {
        responseMimeType: 'application/json'
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(requestBody)
      }
    };

    const req = https.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsedResponse = JSON.parse(responseData);
          
          if (parsedResponse.error) {
            return reject(new Error(parsedResponse.error.message || 'Gemini API Error'));
          }

          const candidates = parsedResponse.candidates;
          if (!candidates || candidates.length === 0) {
            return reject(new Error('No response candidates returned from Gemini'));
          }

          const textResponse = candidates[0].content.parts[0].text;
          const extractedData = JSON.parse(textResponse.trim());
          
          resolve(extractedData);
        } catch (err) {
          console.error('Error parsing Gemini response:', responseData);
          reject(new Error('Failed to parse Gemini model output: ' + err.message));
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.write(requestBody);
    req.end();
  });
};

module.exports = { extractLabelWithGemini };
