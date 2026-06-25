const fs = require('fs');
const path = require('path');

const srcPath = path.resolve(__dirname, 'src/background.js');
const distDir = path.resolve(__dirname, 'dist');
const distPath = path.resolve(distDir, 'background.js');

try {
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }
  
  fs.copyFileSync(srcPath, distPath);
  console.log('✓ Successfully copied background.js to dist/background.js');
} catch (err) {
  console.error('Failed to copy background.js:', err);
  process.exit(1);
}
