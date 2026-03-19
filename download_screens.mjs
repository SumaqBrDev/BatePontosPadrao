import fs from 'fs';
import path from 'path';

const outDir = path.join(process.cwd(), 'Stitch_Screens');
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

// Ensure path is properly escaped for Windows
const dataFile = 'C:\\Users\\team support\\.gemini\\antigravity\\brain\\8dafd32d-906e-4a06-9e0e-ec59181f51f2\\.system_generated\\steps\\234\\output.txt';
const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));

async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.statusText}`);
  const arr = await res.arrayBuffer();
  fs.writeFileSync(dest, Buffer.from(arr));
}

async function run() {
  for (const screen of data.screens) {
    const safeTitle = (screen.title || 'Untitled').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const id = screen.name.split('/').pop().slice(0, 6);

    if (screen.htmlCode && screen.htmlCode.downloadUrl) {
      console.log(`Downloading HTML for ${screen.title}...`);
      await download(screen.htmlCode.downloadUrl, path.join(outDir, `${safeTitle}_${id}.html`));
    }
    
    if (screen.screenshot && screen.screenshot.downloadUrl) {
      console.log(`Downloading Screenshot for ${screen.title}...`);
      await download(screen.screenshot.downloadUrl, path.join(outDir, `${safeTitle}_${id}.png`));
    }
  }
  console.log('All downloads completed. Files are located in Stitch_Screens directory.');
}

run().catch(console.error);
