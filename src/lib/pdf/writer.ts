import { helvetica, helveticaBold, sanitize, widthOfText, type PdfFont } from "./fonts";

export type Rgb = { r: number; g: number; b: number };
export const rgb = (r: number, g: number, b: number): Rgb => ({ r, g, b });

const fmt = (n: number) => (Math.round(n * 1000) / 1000).toString();
const color = (c: Rgb) => `${fmt(c.r)} ${fmt(c.g)} ${fmt(c.b)}`;

function escapeText(text: string): string {
  return sanitize(text).replace(/[\\()]/g, (m) => `\\${m}`);
}

export class PdfPage {
  readonly ops: string[] = [];

  constructor(
    readonly width: number,
    readonly height: number,
  ) {}

  drawText(
    text: string,
    opts: { x: number; y: number; size: number; font?: PdfFont; color?: Rgb },
  ) {
    const font = opts.font ?? helvetica;
    const fill = opts.color ?? rgb(0, 0, 0);
    const resource = font.name === "Helvetica-Bold" ? "/F2" : "/F1";
    this.ops.push(
      `BT ${color(fill)} rg ${resource} ${fmt(opts.size)} Tf ` +
        `1 0 0 1 ${fmt(opts.x)} ${fmt(opts.y)} Tm (${escapeText(text)}) Tj ET`,
    );
  }

  drawRectangle(opts: { x: number; y: number; width: number; height: number; color: Rgb }) {
    this.ops.push(
      `${color(opts.color)} rg ${fmt(opts.x)} ${fmt(opts.y)} ${fmt(opts.width)} ${fmt(opts.height)} re f`,
    );
  }

  drawLine(opts: {
    start: { x: number; y: number };
    end: { x: number; y: number };
    thickness?: number;
    color: Rgb;
  }) {
    this.ops.push(
      `${color(opts.color)} RG ${fmt(opts.thickness ?? 1)} w ` +
        `${fmt(opts.start.x)} ${fmt(opts.start.y)} m ${fmt(opts.end.x)} ${fmt(opts.end.y)} l S`,
    );
  }
}

export class PdfDocument {
  private readonly pages: PdfPage[] = [];
  private title = "";
  private author = "";

  setTitle(value: string) {
    this.title = value;
  }

  setAuthor(value: string) {
    this.author = value;
  }

  addPage(width: number, height: number): PdfPage {
    const page = new PdfPage(width, height);
    this.pages.push(page);
    return page;
  }

  save(): Uint8Array {
    const objects: string[] = [];
    const add = (body: string) => {
      objects.push(body);
      return objects.length; // 1-based object number
    };

    const fontRegular = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const fontBold = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");

    // Reserve the Pages object number so page objects can reference their parent.
    const pagesId = add("");
    const pageIds: number[] = [];

    for (const page of this.pages) {
      const content = page.ops.join("\n");
      const streamId = add(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
      const pageId = add(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${fmt(page.width)} ${fmt(page.height)}] ` +
          `/Resources << /Font << /F1 ${fontRegular} 0 R /F2 ${fontBold} 0 R >> >> ` +
          `/Contents ${streamId} 0 R >>`,
      );
      pageIds.push(pageId);
    }

    objects[pagesId - 1] =
      `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] >>`;

    const catalogId = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    const infoId = add(
      `<< /Title (${escapeText(this.title)}) /Author (${escapeText(this.author)}) /Producer (JAFKA Brothers) >>`,
    );

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(pdf.length);
      pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    }
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (const offset of offsets) {
      pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R /Info ${infoId} 0 R >>\n`;
    pdf += `startxref\n${xrefOffset}\n%%EOF`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
    return bytes;
  }
}

export { helvetica, helveticaBold, widthOfText, type PdfFont };
