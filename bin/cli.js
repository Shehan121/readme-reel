#!/usr/bin/env node
import { Command } from 'commander';
import { parseReadme } from '../src/parseReadme.js';
import { generateTemplate } from '../src/template.js';
import { render } from '../src/render.js';
import { chromium } from 'playwright';

const program = new Command();

program
  .name('readme-reel')
  .description('Turn a README.md into a 10-second dark-mode demo GIF')
  .argument('[readmePath]', 'Path to README.md', './README.md')
  .option('--url <url>', 'URL to screenshot and embed in scene 2')
  .option('--out <path>', 'Output GIF path', './demo.gif')
  .option('--mp4 <path>', 'Also export H.264 MP4')
  .option('--fps <number>', 'Frames per second', '12')
  .option('--width <number>', 'Width in pixels', '960')
  .option('--height <number>', 'Height in pixels', '540')
  .parse();

const opts = program.opts();
const readmePath = program.args[0] || './README.md';
const fps = parseInt(opts.fps, 10);
const width = parseInt(opts.width, 10);
const height = parseInt(opts.height, 10);

// Parse README
let parsed;
try {
  parsed = parseReadme(readmePath);
} catch (e) {
  console.error(`Error: ${e.message}`);
  process.exit(1);
}

// Capture URL screenshot if provided
let urlScreenshot = null;
if (opts.url) {
  try {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(opts.url, { waitUntil: 'networkidle', timeout: 30000 });
    const buffer = await page.screenshot({ type: 'png' });
    urlScreenshot = `data:image/png;base64,${buffer.toString('base64')}`;
    await browser.close();
  } catch (e) {
    console.error(`Warning: Could not capture screenshot of ${opts.url}: ${e.message}`);
  }
}

// Generate template
const html = generateTemplate({
  title: parsed.title || 'Demo',
  tagline: parsed.tagline || '',
  commands: parsed.commands,
  urlScreenshot,
  width,
  height,
  fps
});

// Render
await render({
  html,
  width,
  height,
  fps,
  outPath: opts.out,
  mp4Path: opts.mp4
});
