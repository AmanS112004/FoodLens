/**
 * Multimodal OCR and Entity Parsing Service for ProteinLens using Gemini 2.5 Flash API.
 * 
 * @param {Buffer} imageBuffer - Raw image buffer
 * @param {string} mimeType - Image mime type (e.g. image/png)
 * @returns {Promise<{rawText: string, confidence: number, parsedData: object}>}
 */
const runOcrOnImage = async (imageBuffer, mimeType = 'image/jpeg') => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('No GEMINI_API_KEY configured in backend environment');
  }

  const base64Data = imageBuffer.toString('base64');

  const prompt = `
  Analyze this nutrition facts label or product packaging image. Extract the following fields as JSON. If a field is missing, set it to null. If a field cannot be identified with high confidence, set it to null instead of guessing.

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
              mimeType: mimeType,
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

  const maxRetries = 3;
  let attempt = 0;
  
  while (attempt < maxRetries) {
    try {
      console.log(`[Gemini API] Transmitting image payload to Gemini 2.5 Flash (Attempt ${attempt + 1}/${maxRetries})...`);
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error('[Gemini API] Error status:', response.status, errorBody);
        
        const isRetryableStatus = [429, 500, 502, 503, 504].includes(response.status);
        if (isRetryableStatus && attempt + 1 < maxRetries) {
          const delay = Math.pow(2, attempt + 1) * 1000;
          console.warn(`[Gemini API] Retryable error code ${response.status}. Retrying in ${delay}ms...`);
          attempt++;
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        throw new Error(`Gemini API returned status ${response.status}: ${errorBody}`);
      }

      const json = await response.json();
      if (!json.candidates || !json.candidates[0].content.parts[0].text) {
        throw new Error('Gemini API returned an empty or invalid generation response structure.');
      }

      const responseText = json.candidates[0].content.parts[0].text.trim();
      
      try {
        const parsedData = JSON.parse(responseText);
        
        return {
          rawText: parsedData.rawText || '',
          confidence: parsedData.textExtractionConfidence || 0.95,
          parsedData
        };
      } catch (err) {
        console.error('[Gemini API] Failed to parse generated text to JSON:', responseText);
        throw new Error('Failed to parse Gemini generated content as JSON: ' + err.message);
      }
    } catch (err) {
      if (attempt + 1 < maxRetries && (err.message.includes('fetch') || err.message.includes('network') || err.message.includes('503') || err.message.includes('429'))) {
        const delay = Math.pow(2, attempt + 1) * 1000;
        console.warn(`[Gemini API] Connection or status error: ${err.message}. Retrying in ${delay}ms...`);
        attempt++;
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw err;
      }
    }
  }
};

module.exports = { runOcrOnImage };

module.exports = { runOcrOnImage };
