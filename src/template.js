function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function generateTemplate({ title, tagline, commands, urlScreenshot, width, height, fps }) {
  const safeTitle = escapeHtml(title);
  const safeTagline = escapeHtml(tagline);
  const safeCommands = commands.map(escapeHtml);

  const scene2Content = urlScreenshot
    ? `<img class="screenshot" src="${urlScreenshot}" alt="screenshot" />`
    : `<div class="terminal">
        ${safeCommands.map((cmd, i) => `<div class="terminal-line"><span class="prompt">$</span> <span class="typed typed-${i}"></span><span class="cursor"></span></div>`).join('')}
        ${safeCommands.length === 0 ? '<div class="terminal-line"><span class="prompt">$</span> <span class="typed">echo "Hello World"</span></div>' : ''}
      </div>`;

  const repoCommand = safeCommands.length > 0 ? safeCommands[0] : 'git clone <repo>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${width}, height=${height}">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: ${width}px;
    height: ${height}px;
    overflow: hidden;
    background: #0d1117;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .window {
    width: ${width - 40}px;
    height: ${height - 40}px;
    background: #161b22;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    display: flex;
    flex-direction: column;
  }
  .titlebar {
    height: 36px;
    background: #21262d;
    display: flex;
    align-items: center;
    padding: 0 12px;
    gap: 8px;
    flex-shrink: 0;
  }
  .dot { width: 12px; height: 12px; border-radius: 50%; }
  .dot-red { background: #ff5f57; }
  .dot-yellow { background: #febc2e; }
  .dot-green { background: #28c840; }
  .content {
    flex: 1;
    padding: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }
  .scene {
    position: absolute;
    inset: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    opacity: 0;
    transform: translateY(20px);
  }
  .scene-1 { }
  .scene-2 { }
  .scene-3 { }

  /* Scene 1 */
  .title {
    font-size: 42px;
    font-weight: 700;
    color: #f0f6fc;
    text-align: center;
    margin-bottom: 12px;
    opacity: 0;
    transform: translateY(20px);
  }
  .tagline {
    font-size: 18px;
    color: #8b949e;
    text-align: center;
    max-width: 80%;
    opacity: 0;
    transform: translateY(20px);
  }

  /* Scene 2 - terminal */
  .terminal {
    width: 90%;
    background: #0d1117;
    border: 1px solid #30363d;
    border-radius: 8px;
    padding: 16px;
    font-family: 'SF Mono', 'Fira Code', 'Courier New', monospace;
    font-size: 16px;
    color: #c9d1d9;
    line-height: 1.6;
  }
  .terminal-line { margin: 4px 0; }
  .prompt { color: #7ee787; margin-right: 8px; }
  .cursor {
    display: inline-block;
    width: 8px;
    height: 18px;
    background: #c9d1d9;
    vertical-align: middle;
    margin-left: 2px;
  }

  /* Scene 2 - screenshot */
  .screenshot {
    max-width: 90%;
    max-height: 80%;
    border-radius: 8px;
    border: 1px solid #30363d;
    object-fit: contain;
  }

  /* Scene 3 */
  .summary-card {
    text-align: center;
    padding: 32px;
  }
  .summary-title {
    font-size: 32px;
    font-weight: 700;
    color: #f0f6fc;
    margin-bottom: 16px;
  }
  .summary-text {
    font-size: 16px;
    color: #8b949e;
    margin-bottom: 24px;
  }
  .repo-command {
    display: inline-block;
    background: #21262d;
    border: 1px solid #30363d;
    border-radius: 6px;
    padding: 8px 16px;
    font-family: 'SF Mono', 'Fira Code', 'Courier New', monospace;
    font-size: 14px;
    color: #7ee787;
  }
</style>
</head>
<body>
<div class="window">
  <div class="titlebar">
    <span class="dot dot-red"></span>
    <span class="dot dot-yellow"></span>
    <span class="dot dot-green"></span>
  </div>
  <div class="content">
    <div class="scene scene-1">
      <div class="title">${safeTitle}</div>
      <div class="tagline">${safeTagline}</div>
    </div>
    <div class="scene scene-2">
      ${scene2Content}
    </div>
    <div class="scene scene-3">
      <div class="summary-card">
        <div class="summary-title">Get Started</div>
        <div class="summary-text">Clone, install, and run in seconds.</div>
        <div class="repo-command">${repoCommand}</div>
      </div>
    </div>
  </div>
</div>

<script>
  const commands = ${JSON.stringify(safeCommands)};
  const hasScreenshot = ${urlScreenshot ? 'true' : 'false'};

  function easeOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  window.__setTime = function(ms) {
    const t = ms / 1000;

    // Scene 1: 0-3s (fade in 0-0.5s, fade out 2.7-3s)
    const s1 = document.querySelector('.scene-1');
    let s1Opacity = 0;
    let s1Y = 20;
    if (t < 0.5) {
      const p = easeOut(clamp(t / 0.5, 0, 1));
      s1Opacity = p;
      s1Y = 20 * (1 - p);
    } else if (t < 2.7) {
      s1Opacity = 1;
      s1Y = 0;
    } else if (t < 3.0) {
      const p = easeOut(clamp((t - 2.7) / 0.3, 0, 1));
      s1Opacity = 1 - p;
      s1Y = -20 * p;
    }
    s1.style.opacity = s1Opacity;
    s1.style.transform = 'translateY(' + s1Y + 'px)';

    // Title & tagline within scene 1
    const titleEl = document.querySelector('.title');
    const taglineEl = document.querySelector('.tagline');
    if (titleEl) {
      let tp = 0, ty = 20;
      if (t < 0.8) {
        const p = easeOut(clamp((t - 0.2) / 0.6, 0, 1));
        tp = p; ty = 20 * (1 - p);
      } else {
        tp = 1; ty = 0;
      }
      titleEl.style.opacity = tp;
      titleEl.style.transform = 'translateY(' + ty + 'px)';
    }
    if (taglineEl) {
      let tp = 0, ty = 20;
      if (t < 1.1) {
        const p = easeOut(clamp((t - 0.5) / 0.6, 0, 1));
        tp = p; ty = 20 * (1 - p);
      } else {
        tp = 1; ty = 0;
      }
      taglineEl.style.opacity = tp;
      taglineEl.style.transform = 'translateY(' + ty + 'px)';
    }

    // Scene 2: 3-7s
    const s2 = document.querySelector('.scene-2');
    let s2Opacity = 0;
    let s2Y = 20;
    if (t >= 3 && t < 3.5) {
      const p = easeOut(clamp((t - 3) / 0.5, 0, 1));
      s2Opacity = p;
      s2Y = 20 * (1 - p);
    } else if (t >= 3.5 && t < 6.7) {
      s2Opacity = 1;
      s2Y = 0;
    } else if (t >= 6.7 && t < 7.0) {
      const p = easeOut(clamp((t - 6.7) / 0.3, 0, 1));
      s2Opacity = 1 - p;
      s2Y = -20 * p;
    }
    s2.style.opacity = s2Opacity;
    s2.style.transform = 'translateY(' + s2Y + 'px)';

    // Terminal typing
    if (!hasScreenshot) {
      commands.forEach((cmd, i) => {
        const el = document.querySelector('.typed-' + i);
        if (!el) return;
        const cmdStart = 3.2 + i * 1.5;
        const elapsed = t - cmdStart;
        if (elapsed <= 0) { el.textContent = ''; return; }
        const chars = Math.floor(elapsed * 30);
        el.textContent = cmd.slice(0, Math.min(chars, cmd.length));
      });
    }

    // Cursor blink
    const cursors = document.querySelectorAll('.cursor');
    cursors.forEach(c => {
      const blinkCycle = Math.floor(t * 2) % 2;
      c.style.opacity = blinkCycle === 0 ? '1' : '0';
    });

    // Scene 3: 7-10s
    const s3 = document.querySelector('.scene-3');
    let s3Opacity = 0;
    let s3Y = 20;
    if (t >= 7 && t < 7.5) {
      const p = easeOut(clamp((t - 7) / 0.5, 0, 1));
      s3Opacity = p;
      s3Y = 20 * (1 - p);
    } else if (t >= 7.5) {
      s3Opacity = 1;
      s3Y = 0;
    }
    s3.style.opacity = s3Opacity;
    s3.style.transform = 'translateY(' + s3Y + 'px)';
  };

  // Initialize
  window.__setTime(0);
</script>
</body>
</html>`;
}
