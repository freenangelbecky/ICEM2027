const fs = require('fs');
const path = require('path');

const images = {
  logoUniv: 'public/logo-univ.png',
  logoIsg: 'public/logo-isg.jpg',
  logo3e: 'public/logo-3e.png',
  cachet: 'public/cachet.png',
  rib: 'public/rib.png',
  fees: 'public/fees.png',
  cachet1: 'public/cachet1.png',
  rib_en: 'public/rib-en.png',
  fees_en: 'public/fees-en.png',
};

let output = 'export const IMAGES_BASE64 = {\n';

Object.entries(images).forEach(([name, filePath]) => {
  try {
    const imageBuffer = fs.readFileSync(filePath);
    const base64 = imageBuffer.toString('base64');
    const ext = path.extname(filePath).substring(1);
    const mimeType = ext === 'jpg' || ext === 'jpeg' ? 'image/jpeg' : 'image/png';
    
    output += `  ${name}: "data:${mimeType};base64,${base64}",\n`;
    console.log(`✅ ${name} converted`);
  } catch (error) {
    console.error(`❌ ${name} failed:`, error.message);
  }
});

output += '}\n';

fs.writeFileSync('lib/images-base64.ts', output);
console.log('\n✅ File created: lib/images-base64.ts');