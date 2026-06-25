const https = require('https');
const querystring = require('querystring');

require('dotenv').config();
const apiKey = process.env.OCR_API_KEY;

const base64Pixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const postData = querystring.stringify({
  apikey: apiKey,
  base64Image: base64Pixel,
  language: 'eng',
  isOverlayRequired: false
});

const options = {
  hostname: 'api.ocr.space',
  port: 443,
  path: '/parse/image',
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Content-Length': Buffer.byteLength(postData)
  }
};

const req = https.request(options, (res) => {
  let responseData = '';
  res.on('data', (chunk) => { responseData += chunk; });
  res.on('end', () => {
    console.log('Status code:', res.statusCode);
    try {
      const parsed = JSON.parse(responseData);
      console.log('Response body:', JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log('Raw response:', responseData);
    }
  });
});

req.on('error', (err) => {
  console.error('Request error:', err);
});

req.write(postData);
req.end();
