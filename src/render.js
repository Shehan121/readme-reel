import { chromium } from 'playwright';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { mkdtemp, rm } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { statSync, mkdirSync } from 'fs';

const execFileAsync = promisify(execFile);

export async function render({ html, width, height, fps, outPath, mp4Path }) {
  // Check ffmpeg
  try {
    await execFileAsync('ffmpeg', ['-version']);
  } catch (e) {
    console.error('Error: ffmpeg is not installed or not on PATH.');
    console.error('Install it from https://ffmpeg.org/download.html');
    process.exit(1);
  }

  const framesDir = await mkdtemp(join(tmpdir(), 'readme-reel-'));

  try {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width, height } });

    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);

    const totalFrames = fps * 10;
    const frameInterval = 1000 / fps;

    for (let i = 0; i < totalFrames; i++) {
      const ms = i * frameInterval;
      await page.evaluate((t) => window.__setTime(t), ms);
      await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
      const framePath = join(framesDir, `frame_${String(i).padStart(5, '0')}.png`);
      await page.screenshot({ path: framePath });
    }

    await browser.close();

    // Ensure output directory exists
    const outDir = join(outPath, '..');
    try { mkdirSync(outDir, { recursive: true }); } catch (e) { /* exists */ }

    // Two-pass GIF encoding
    const palettePath = join(framesDir, 'palette.png');

    // Pass 1: palettegen
    await execFileAsync('ffmpeg', [
      '-y',
      '-framerate', String(fps),
      '-i', join(framesDir, 'frame_%05d.png'),
      '-vf', 'palettegen=stats_mode=diff',
      palettePath
    ]);

    // Pass 2: paletteuse
    await execFileAsync('ffmpeg', [
      '-y',
      '-framerate', String(fps),
      '-i', join(framesDir, 'frame_%05d.png'),
      '-i', palettePath,
      '-lavfi', 'paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
      '-loop', '0',
      outPath
    ]);

    // MP4 if requested
    if (mp4Path) {
      const mp4Dir = join(mp4Path, '..');
      try { mkdirSync(mp4Dir, { recursive: true }); } catch (e) { /* exists */ }
      await execFileAsync('ffmpeg', [
        '-y',
        '-framerate', String(fps),
        '-i', join(framesDir, 'frame_%05d.png'),
        '-c:v', 'libx264',
        '-preset', 'medium',
        '-crf', '23',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        mp4Path
      ]);
    }

    // Check file size
    const stats = statSync(outPath);
    const sizeMB = stats.size / (1024 * 1024);
    if (sizeMB > 10) {
      console.warn(`Warning: Output GIF is ${sizeMB.toFixed(1)} MB, which exceeds 10 MB.`);
    }

    console.log(`Created: ${outPath}`);
    if (mp4Path) console.log(`Created: ${mp4Path}`);

  } finally {
    await rm(framesDir, { recursive: true, force: true });
  }
}
