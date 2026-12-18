import express from 'express';
import { parseReadme } from './parseReadme.js';
import { generateTemplate } from './template.js';
import { render } from './render.js';
import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.post('/api/generate', async (req, res) => {
  try {
    const { readme, url, width, height, fps } = req.body;

    if (!readme || !readme.trim()) {
      return res.status(400).json({ error: 'README content is required' });
    }

    // Write README to temp file for parser
    const tmpReadme = path.join('/tmp', `readme-${Date.now()}.md`);
    fs.writeFileSync(tmpReadme, readme);

    const parsed = parseReadme(tmpReadme);
    fs.unlinkSync(tmpReadme);

    // Capture URL screenshot if provided
    let urlScreenshot = null;
    if (url && url.trim()) {
      try {
        const browser = await chromium.launch({ headless: true });
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
        await page.goto(url.trim(), { waitUntil: 'networkidle', timeout: 30000 });
        const buffer = await page.screenshot({ type: 'png' });
        urlScreenshot = `data:image/png;base64,${buffer.toString('base64')}`;
        await browser.close();
      } catch (e) {
        console.error(`URL capture failed: ${e.message}`);
      }
    }

    const w = parseInt(width, 10) || 960;
    const h = parseInt(height, 10) || 540;
    const f = parseInt(fps, 10) || 12;

    const html = generateTemplate({
      title: parsed.title || 'Demo',
      tagline: parsed.tagline || '',
      commands: parsed.commands,
      urlScreenshot,
      width: w,
      height: h,
      fps: f
    });

    const outPath = path.join('/tmp', `demo-${Date.now()}.gif`);
    await render({ html, width: w, height: h, fps: f, outPath });

    const gifBuffer = fs.readFileSync(outPath);
    res.set('Content-Type', 'image/gif');
    res.send(gifBuffer);

    // Cleanup
    try { fs.unlinkSync(outPath); } catch (e) {}
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`readme-reel web app running at http://localhost:${PORT}`);
});
