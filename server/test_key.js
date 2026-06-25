const https = require('https');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY;


const requestBody = JSON.stringify({
  contents: [{
    parts: [{ text: "Hello! Tell me in one word if you are working." }]
  }]
});

const options = {
  hostname: 'generativelanguage.googleapis.com',
  port: 443,
  path: `/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(requestBody)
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

req.write(requestBody);
req.end();
