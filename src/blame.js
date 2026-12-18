import { groupBy, sumTokens, countCalls } from './stats.js';

export function blame(events) {
  const groups = groupBy(events, (ev) => `${ev.kind}|${ev.label}`);

  const items = [];
  for (const [key, evts] of Object.entries(groups)) {
    const [kind, label] = key.split('|');
    const totalTokens = sumTokens(evts);
    const calls = countCalls(evts);
    const sources = new Set(evts.map((e) => e.source));
    items.push({
      kind,
      label,
      approxTokens: totalTokens,
      calls,
      sources: [...sources],
      events: evts,
    });
  }

  items.sort((a, b) => b.approxTokens - a.approxTokens);
  return items;
}
