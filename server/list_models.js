require('dotenv').config();

async function listModels() {
  const apiKey = process.env.GEMINI_API_KEY;
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    const json = await res.json();
    console.log(JSON.stringify(json.models.map(m => m.name), null, 2));
  } catch (err) {
    console.error(err);
  }
}

listModels();
