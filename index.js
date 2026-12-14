const segmenter = new Intl.Segmenter('ar', {granularity:'grapheme'});
const lengthOf = text => Array.from(segmenter.segment(text)).length;
const timestamp = /^(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})$/;

function millis(input) {
  const match = timestamp.exec(input);
  if (!match) throw new SyntaxError('Invalid SRT timestamp');
  const [, hours, minutes, seconds, ms] = match.map(Number);
  return ((hours * 60 + minutes) * 60 + seconds) * 1000 + ms;
}

function validate(width) {
  if (!Number.isInteger(width) || width < 1 || width > 200) {
    throw new RangeError('Width must be an integer from 1 to 200');
  }
}

/** Minimize line count, then the sum of squared unused space across all lines. */
export function wrapLine(text, width = 36) {
  validate(width);
  if (/[\r\n]/.test(text)) throw new SyntaxError('Expected one line');
  if (!text.trim() || lengthOf(text) <= width) return [text];
  const words = text.trim().split(/[ \t]+/);
  const sizes = words.map(lengthOf);
  const n = words.length;
  const best = Array(n + 1);
  best[n] = {lines:0, cost:0};
  for (let i = n - 1; i >= 0; i--) {
    let size = 0;
    for (let j = i; j < n; j++) {
      size += sizes[j] + (j > i ? 1 : 0);
      if (size > width && j > i) break;
      const tail = best[j + 1];
      const lines = 1 + tail.lines;
      const cost = tail.cost + (width - size) ** 2;
      // A later break fills the first line more when both layouts score equally.
      if (!best[i] || lines < best[i].lines || (lines === best[i].lines && cost <= best[i].cost)) {
        best[i] = {lines, cost, next:j + 1};
      }
    }
  }
  const output = [];
  for (let i = 0; i < n; i = best[i].next) output.push(words.slice(i, best[i].next).join(' '));
  return output;
}

export function wrapSrt(source, width = 36) {
  validate(width);
  const bom = source.startsWith('\uFEFF') ? '\uFEFF' : '';
  const body = source.slice(bom.length);
  const newline = body.includes('\r\n') ? '\r\n' : '\n';
  if (/[\r\n]/.test(body.replaceAll(newline, ''))) throw new SyntaxError('Mixed or unsupported line endings');
  if (!body.trim()) throw new SyntaxError('Empty subtitle file');
  const rows = body.split(newline);
  const output = [];
  for (let i = 0; i < rows.length;) {
    if (!rows[i].trim()) {
      output.push(rows[i++]);
      continue;
    }
    const index = rows[i++];
    const timing = rows[i++];
    const parts = timing?.split(/[ \t]+-->[ \t]+/);
    if (!/^\d+$/.test(index) || parts?.length !== 2 || millis(parts[0]) >= millis(parts[1])) {
      throw new SyntaxError('Invalid SRT header near line ' + (i - 1));
    }
    output.push(index, timing);
    if (!rows[i]?.trim()) throw new SyntaxError('Missing text in cue ' + index);
    while (i < rows.length && rows[i].trim()) {
      const text = rows[i++];
      if (text.includes('-->')) throw new SyntaxError('Missing cue separator near line ' + i);
      if (/<[^>]*>|\{\\/.test(text)) throw new SyntaxError('Markup is unsupported in cue ' + index);
      for (const line of wrapLine(text, width)) output.push(line);
    }
  }
  return bom + output.join(newline);
}
