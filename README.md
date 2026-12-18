# readme-reel

Turn any `README.md` into a crisp 10-second dark-mode demo GIF for GitHub.

![Demo](./assets/demo.gif)

## What it does

Reads your `README.md` and generates a 10-second animated GIF with 3 scenes:

1. **Scene 1 (0–3s):** Your project title and tagline fade in.
2. **Scene 2 (3–7s):** A terminal types out your code commands. Or a screenshot of a live URL if you pass `--url`.
3. **Scene 3 (7–10s):** A summary card with your repo command.

The output is a standard GIF file. You can embed it in your GitHub README.

## Install

```bash
npm install readme-reel
npx playwright install chromium
```

Make sure `ffmpeg` is installed and on your PATH.

## Usage

```bash
npx readme-reel ./README.md --out ./assets/demo.gif
```

### Options

| Flag | Default | Description |
|------|---------|-------------|
| `[readmePath]` | `./README.md` | Path to your README file |
| `--url <url>` | — | Screenshot a live page for scene 2 |
| `--out <path>` | `./demo.gif` | Output GIF path |
| `--mp4 <path>` | — | Also export an H.264 MP4 |
| `--fps <number>` | `12` | Frames per second |
| `--width <number>` | `960` | Width in pixels |
| `--height <number>` | `540` | Height in pixels |

### Examples

Basic:
```bash
npx readme-reel ./README.md --out ./assets/demo.gif
```

With live URL screenshot:
```bash
npx readme-reel ./README.md --url https://yoursite.com --out ./assets/demo.gif
```

With MP4 export:
```bash
npx readme-reel ./README.md --out ./assets/demo.gif --mp4 ./assets/demo.mp4
```

Smaller file size:
```bash
npx readme-reel ./README.md --out ./assets/demo.gif --fps 8 --width 640 --height 360
```

## Requirements

- Node.js 18+
- `ffmpeg` on PATH
- Playwright Chromium (`npx playwright install chromium`)

## License

MIT
