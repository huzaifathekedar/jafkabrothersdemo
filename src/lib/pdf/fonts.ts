// Base-14 Helvetica advance widths (units per 1000) for ASCII 32..126.
// Used for text measurement/wrapping without any external PDF dependency.

const HELVETICA = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667,
  611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500,
  222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];

const HELVETICA_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556,
  556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667,
  611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667,
  667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556,
  278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
];

export type PdfFont = { name: "Helvetica" | "Helvetica-Bold"; widths: number[] };

export const helvetica: PdfFont = { name: "Helvetica", widths: HELVETICA };
export const helveticaBold: PdfFont = { name: "Helvetica-Bold", widths: HELVETICA_BOLD };

const REPLACEMENTS: Record<string, string> = {
  "\u2014": "-",
  "\u2013": "-",
  "\u2018": "'",
  "\u2019": "'",
  "\u201c": '"',
  "\u201d": '"',
  "\u2026": "...",
  "\u00a0": " ",
  "\u2022": "-",
  "\u00d7": "x",
};

/** Collapses text down to the printable ASCII range the base-14 fonts cover. */
export function sanitize(text: string): string {
  let out = "";
  for (const char of text) {
    const mapped = REPLACEMENTS[char] ?? char;
    for (const c of mapped) {
      const code = c.charCodeAt(0);
      out += code >= 32 && code <= 126 ? c : " ";
    }
  }
  return out;
}

export function widthOfText(text: string, size: number, font: PdfFont): number {
  let total = 0;
  const clean = sanitize(text);
  for (let i = 0; i < clean.length; i++) {
    total += font.widths[clean.charCodeAt(i) - 32] ?? 500;
  }
  return (total * size) / 1000;
}
