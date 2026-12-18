import { readFileSync } from 'fs';

export function parseReadme(readmePath) {
  let content;
  try {
    content = readFileSync(readmePath, 'utf-8');
  } catch (e) {
    throw new Error(`Could not read README: ${readmePath}`);
  }

  const lines = content.split('\n');

  // Title: first # heading
  let title = '';
  for (const line of lines) {
    const match = line.match(/^#\s+(.+)$/);
    if (match) {
      title = match[1].trim();
      break;
    }
  }

  // Tagline: first non-empty paragraph under the heading
  let tagline = '';
  let foundTitle = false;
  for (const line of lines) {
    if (line.match(/^#\s+/)) {
      foundTitle = true;
      continue;
    }
    if (foundTitle && line.trim() && !line.startsWith('#') && !line.startsWith('```') && !line.startsWith('![') && !line.startsWith('[')) {
      tagline = line.trim();
      break;
    }
  }

  // Commands: up to 2 code lines from the first fenced code block
  const commands = [];
  let inCodeBlock = false;
  for (const line of lines) {
    if (line.match(/^```/)) {
      if (inCodeBlock) {
        break;
      }
      inCodeBlock = true;
      continue;
    }
    if (inCodeBlock && commands.length < 2) {
      const trimmed = line.trim();
      if (trimmed) {
        commands.push(trimmed);
      }
    }
  }

  return { title, tagline, commands };
}
