/**
 * Minimal RFC 4180 CSV reader/writer (UTF-8, comma separated, quoted fields with "" escapes and line breaks).
 * No dependency, so the data layer can be read by any design or script.
 */

/** Parse CSV text into an array of objects keyed by the header row. */
export function parseCsv(text, file = 'CSV') {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // BOM written by some spreadsheet programs
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let line = 1;
  const lines = [];
  let rowStart = 1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else { if (c === '\n') line++; field += c; }
    } else if (c === '"') {
      if (field !== '') throw new Error(`${file}:${line}: quote inside an unquoted field`);
      quoted = true;
    } else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      rows.push(row); lines.push(rowStart);
      row = []; line++; rowStart = line;
    } else field += c;
  }
  if (quoted) throw new Error(`${file}:${rowStart}: a quoted field is not closed`);
  if (field !== '' || row.length) { row.push(field); rows.push(row); lines.push(rowStart); }
  const nonEmpty = rows.map((r, i) => [r, lines[i]]).filter(([r]) => !(r.length === 1 && r[0] === ''));
  if (!nonEmpty.length) return Object.assign([], { header: [] });
  const [header] = nonEmpty[0];
  const records = nonEmpty.slice(1).map(([r, ln]) => {
    if (r.length !== header.length) {
      throw new Error(`${file}:${ln}: ${r.length} values but the header has ${header.length} columns`);
    }
    const o = {};
    header.forEach((h, i) => { o[h] = r[i].trim(); });
    Object.defineProperty(o, '__line', { value: ln, enumerable: false });
    return o;
  });
  return Object.assign(records, { header });
}

const needsQuotes = /[",\r\n]|^\s|\s$/;
const cell = (v) => {
  const s = v === undefined || v === null ? '' : String(v);
  return needsQuotes.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** Serialize records with the given column order. */
export function toCsv(records, columns) {
  return [columns.map(cell).join(','), ...records.map((r) => columns.map((c) => cell(r[c])).join(','))].join('\n') + '\n';
}
