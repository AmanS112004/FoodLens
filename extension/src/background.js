// Background Service Worker for ProteinLens Chrome Extension
// Handles fetching remote images and routing analysis requests to the backend to bypass host CORS and CSP.

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'ANALYZE_IMAGE') {
    analyzeImage(request.imageUrl || request.base64Data)
      .then(data => sendResponse({ success: true, data }))
      .catch(err => {
        console.error('[Background] Image Analysis Error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true; // Asynchronous message channel open
  }
  
  if (request.type === 'ANALYZE_METADATA') {
    analyzeMetadata(request.metadata)
      .then(data => sendResponse({ success: true, data }))
      .catch(err => {
        console.error('[Background] Metadata Analysis Error:', err);
        sendResponse({ success: false, error: err.message });
      });
    return true; // Asynchronous message channel open
  }

  if (request.type === 'CAPTURE_TAB') {
    chrome.tabs.captureVisibleTab(null, { format: 'png' }, (dataUrl) => {
      if (chrome.runtime.lastError) {
        console.error('[Background] Capture Error:', chrome.runtime.lastError);
        sendResponse({ success: false, error: chrome.runtime.lastError.message });
      } else {
        sendResponse({ success: true, dataUrl });
      }
    });
    return true; // Asynchronous message channel open
  }
});

async function analyzeImage(imageUrlOrBase64) {
  console.log(`[Background] Fetching image from payload...`);
  const imgResponse = await fetch(imageUrlOrBase64);
  if (!imgResponse.ok) {
    throw new Error(`Failed to fetch image: ${imgResponse.statusText}`);
  }
  
  const originalBlob = await imgResponse.blob();
  let mimeType = originalBlob.type;
  if (!mimeType || mimeType === 'application/octet-stream') {
    if (imageUrlOrBase64.startsWith('data:')) {
      mimeType = imageUrlOrBase64.split(';')[0].split(':')[1] || 'image/jpeg';
    } else {
      const ext = imageUrlOrBase64.split('.').pop().split('?')[0].toLowerCase();
      if (ext === 'webp') mimeType = 'image/webp';
      else if (ext === 'png') mimeType = 'image/png';
      else mimeType = 'image/jpeg';
    }
  }
  const blob = new Blob([originalBlob], { type: mimeType });
  const filename = mimeType === 'image/webp' ? 'scan.webp' : mimeType === 'image/png' ? 'scan.png' : 'scan.jpg';

  const formData = new FormData();
  formData.append('images', blob, filename);
  
  console.log('[Background] Sending FormData payload to backend /api/analyze...');
  const backendRes = await fetch('http://localhost:5000/api/analyze', {
    method: 'POST',
    body: formData
  });
  
  if (!backendRes.ok) {
    const errorText = await backendRes.text();
    throw new Error(`Backend scan failed: ${errorText}`);
  }
  
  const data = await backendRes.json();
  console.log('[Background] Received pipeline results:', data);
  return data;
}

async function analyzeMetadata(metadata) {
  console.log('[Background] Sending metadata payload to backend /api/products/analyze...', metadata);
  const backendRes = await fetch('http://localhost:5000/api/products/analyze', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(metadata)
  });
  
  if (!backendRes.ok) {
    const errorText = await backendRes.text();
    throw new Error(`Backend metadata analysis failed: ${errorText}`);
  }
  
  const data = await backendRes.json();
  console.log('[Background] Received metadata results:', data);
  return data;
}
