import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  PdfDocument,
  helvetica,
  helveticaBold,
  rgb,
  widthOfText,
  type PdfFont,
  type PdfPage,
} from "@/lib/pdf/writer";

const NAVY = rgb(0.059, 0.09, 0.165);
const ORANGE = rgb(0.976, 0.451, 0.086);
const GREY = rgb(0.35, 0.38, 0.42);
const WHITE = rgb(1, 1, 1);
const LINE = rgb(0.85, 0.87, 0.9);

export const Route = createFileRoute("/catalogue.pdf")({
  server: {
    handlers: {
      GET: async () => {
        const [{ data: categories }, { data: products }] = await Promise.all([
          supabase.from("categories").select("*").order("sort_order"),
          supabase.from("products").select("*").eq("is_published", true).order("sort_order"),
        ]);

        const pdf = new PdfDocument();
        pdf.setTitle("JAFKA Brothers - Product Catalogue");
        pdf.setAuthor("JAFKA Brothers");

        const W = 595.28;
        const H = 841.89;
        const M = 50;

        let page: PdfPage = pdf.addPage(W, H);
        let y = H - M;

        const newPage = () => {
          page = pdf.addPage(W, H);
          y = H - M;
        };
        const space = (n: number) => {
          if (y - n < M + 30) newPage();
          y -= n;
        };
        const wrap = (text: string, size: number, maxWidth: number, font: PdfFont = helvetica) => {
          const words = text.split(/\s+/);
          const lines: string[] = [];
          let line = "";
          for (const word of words) {
            const next = line ? `${line} ${word}` : word;
            if (widthOfText(next, size, font) > maxWidth) {
              if (line) lines.push(line);
              line = word;
            } else {
              line = next;
            }
          }
          if (line) lines.push(line);
          return lines;
        };
        const para = (
          text: string,
          size = 10,
          font: PdfFont = helvetica,
          color = GREY,
          indent = 0,
        ) => {
          for (const line of wrap(text, size, W - M * 2 - indent, font)) {
            space(size + 4);
            page.drawText(line, { x: M + indent, y, size, font, color });
          }
        };

        // Cover
        page.drawRectangle({ x: 0, y: H - 220, width: W, height: 220, color: NAVY });
        page.drawText("JAFKA BROTHERS", {
          x: M,
          y: H - 110,
          size: 28,
          font: helveticaBold,
          color: WHITE,
        });
        page.drawText("Product Catalogue", {
          x: M,
          y: H - 145,
          size: 16,
          font: helvetica,
          color: ORANGE,
        });
        page.drawText(
          "Industrial Safety Gloves - Manufactured in Pakistan, supplied from Dubai, UAE",
          { x: M, y: H - 175, size: 9, font: helvetica, color: rgb(0.85, 0.87, 0.9) },
        );
        y = H - 260;
        para(
          "This catalogue is generated from our current online product data. Photography and final specification sheets are added as product content is finalised. For pricing, samples, OEM and private label enquiries, contact our export sales team.",
          10,
        );
        space(14);
        para("Payment terms: TT, LC, CAD   |   Currencies: USD, AED, PKR", 10, helveticaBold, NAVY);
        para(
          "Incoterms: FOB, CIF, EXW, DAP   |   Shipping: Sea, Air, DHL, FedEx, UPS",
          10,
          helveticaBold,
          NAVY,
        );
        space(10);
        para(`Generated: ${new Date().toISOString().slice(0, 10)}`, 9);

        const catList = categories ?? [];
        const prodList = products ?? [];

        for (const cat of catList) {
          newPage();
          page.drawRectangle({ x: 0, y: y - 6, width: W, height: 34, color: NAVY });
          page.drawText(cat.name, { x: M, y: y + 4, size: 14, font: helveticaBold, color: WHITE });
          y -= 40;
          if (cat.description) para(cat.description, 10);
          space(8);

          const items = prodList.filter((p) => p.category_id === cat.id);
          if (items.length === 0) {
            para(
              "Products for this category are being finalised. Contact us for current availability.",
              10,
            );
            continue;
          }

          for (const p of items) {
            space(20);
            page.drawText(p.name, { x: M, y, size: 12, font: helveticaBold, color: NAVY });
            if (p.short_description) para(p.short_description, 9.5);
            const specs: [string, string][] = [
              ["Material", p.material ?? "-"],
              ["Sizes", p.sizes?.join(", ") || "-"],
              ["Colours", p.colors?.join(", ") || "-"],
              ["Thickness", p.thickness ?? "-"],
              ["Weight", p.weight ?? "-"],
              ["Certifications", p.certifications?.join(", ") || "-"],
              ["Packaging", p.packaging ?? "-"],
              ["MOQ", p.moq ?? "-"],
              ["Lead time", p.lead_time ?? "-"],
              ["Capacity", p.manufacturing_capacity ?? "-"],
              ["Export markets", p.export_countries?.join(", ") || "-"],
              ["OEM / private label", p.oem_available ? "Available" : "Not available"],
            ];
            for (const [label, value] of specs) {
              space(13);
              page.drawText(`${label}:`, {
                x: M + 8,
                y,
                size: 9,
                font: helveticaBold,
                color: NAVY,
              });
              const lines = wrap(String(value), 9, W - M * 2 - 130);
              page.drawText(lines[0] ?? "-", {
                x: M + 130,
                y,
                size: 9,
                font: helvetica,
                color: GREY,
              });
              for (const extra of lines.slice(1)) {
                space(11);
                page.drawText(extra, { x: M + 130, y, size: 9, font: helvetica, color: GREY });
              }
            }
            space(10);
            page.drawLine({
              start: { x: M, y },
              end: { x: W - M, y },
              thickness: 0.5,
              color: LINE,
            });
          }
        }

        // Back page
        newPage();
        page.drawText("Contact", { x: M, y, size: 16, font: helveticaBold, color: NAVY });
        y -= 10;
        para("JAFKA Brothers - Gulfam Furqan Goods Wholesale LLC, Dubai, UAE", 10);
        para("Sales Manager: Gulfam Ali", 10);
        para("Phone / WhatsApp: +971 55 756 5917  |  Mobile: +971 58 620 2512", 10);
        para("Email: Gulfamali025@gmail.com  |  jafka.brothers.16@gmail.com", 10);
        para("Working hours: Monday-Saturday, 9:00 AM-6:00 PM GST (UTC+4)", 10);
        space(12);
        para("Sample orders are available on request.", 10, helveticaBold, ORANGE);

        const bytes = pdf.save();
        return new Response(bytes as unknown as BodyInit, {
          headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": 'inline; filename="jafka-brothers-catalogue.pdf"',
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
