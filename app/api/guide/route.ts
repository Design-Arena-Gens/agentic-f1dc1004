import { NextResponse } from "next/server";
import {
  guideSections,
  guideSubtitle,
  guideTitle,
  implementationChecklist,
  toolStack
} from "@/lib/guideContent";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { PDFFont, PDFPage } from "pdf-lib";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 56;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const LINE_HEIGHT = 16;

type Fonts = {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
};

type DocContext = {
  doc: PDFDocument;
  page: PDFPage;
  fonts: Fonts;
  y: number;
};

async function createContext(): Promise<DocContext> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);

  return {
    doc,
    page,
    fonts: { regular, bold, italic },
    y: PAGE_HEIGHT - MARGIN
  };
}

function ensureSpace(ctx: DocContext, required: number) {
  if (ctx.y - required < MARGIN) {
    ctx.page = ctx.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    ctx.y = PAGE_HEIGHT - MARGIN;
  }
}

function wrapText(text: string, maxWidth: number, font: PDFFont, size: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word) => {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, size);
    if (testWidth <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      currentLine = word;
    }
  });

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

function drawTextBlock(ctx: DocContext, text: string, options?: { size?: number; color?: [number, number, number]; font?: keyof Fonts; lineHeight?: number }) {
  const size = options?.size ?? 11;
  const color = options?.color ?? [0.12, 0.15, 0.18];
  const font = options?.font ? ctx.fonts[options.font] : ctx.fonts.regular;
  const lineHeight = options?.lineHeight ?? LINE_HEIGHT;
  const lines = wrapText(text, CONTENT_WIDTH, font, size);

  lines.forEach((line) => {
    ensureSpace(ctx, lineHeight);
    ctx.page.drawText(line, {
      x: MARGIN,
      y: ctx.y,
      size,
      font,
      color: rgb(color[0], color[1], color[2])
    });
    ctx.y -= lineHeight;
  });
  ctx.y -= 4;
}

function drawSectionTitle(ctx: DocContext, text: string) {
  ensureSpace(ctx, LINE_HEIGHT * 1.6);
  ctx.page.drawText(text, {
    x: MARGIN,
    y: ctx.y,
    size: 16,
    font: ctx.fonts.bold,
    color: rgb(0.06, 0.09, 0.16)
  });
  ctx.y -= LINE_HEIGHT * 1.6;
}

function drawBulletList(ctx: DocContext, items: string[], options?: { numbered?: boolean; marker?: string; size?: number }) {
  const size = options?.size ?? 11;
  const lineHeight = LINE_HEIGHT;
  const font = ctx.fonts.regular;

  items.forEach((item, index) => {
    const prefix = options?.numbered ? `${index + 1}.` : options?.marker ?? "•";
    const labelWidth = ctx.fonts.bold.widthOfTextAtSize(prefix, size) + 8;
    const lines = wrapText(item, CONTENT_WIDTH - labelWidth, font, size);

    lines.forEach((line, lineIndex) => {
      ensureSpace(ctx, lineHeight);
      if (lineIndex === 0) {
        ctx.page.drawText(prefix, {
          x: MARGIN,
          y: ctx.y,
          size,
          font: ctx.fonts.bold,
          color: rgb(0.1, 0.12, 0.2)
        });
      }
      ctx.page.drawText(line, {
        x: MARGIN + labelWidth,
        y: ctx.y,
        size,
        font,
        color: rgb(0.2, 0.25, 0.32)
      });
      ctx.y -= lineHeight;
    });
    ctx.y -= 6;
  });
}

async function buildPdf(): Promise<Uint8Array> {
  const ctx = await createContext();

  drawTextBlock(ctx, guideTitle, { size: 22, color: [0.05, 0.1, 0.2], font: "bold", lineHeight: 22 });
  ctx.y -= 8;
  drawTextBlock(ctx, guideSubtitle, { size: 12, color: [0.15, 0.2, 0.28], lineHeight: 16 });

  drawSectionTitle(ctx, "Como usar este guia");
  drawTextBlock(ctx, "Utilize este material como manual estratégico e operacional. Aplique cada etapa do pipeline para construir um canal de vídeos curtos totalmente automático, mantendo anonimato e consistência de publicação.");

  guideSections.forEach((section, sectionIndex) => {
    drawSectionTitle(ctx, `${sectionIndex + 1}. ${section.title}`);
    drawTextBlock(ctx, section.summary);
    drawBulletList(
      ctx,
      section.steps.map((step) => step),
      { numbered: true }
    );

    if (section.resources?.length) {
      drawTextBlock(ctx, "Recursos recomendados:", { font: "bold" });
      section.resources.forEach((resource) => {
        drawTextBlock(ctx, `${resource.name} – ${resource.description}`, { size: 10, color: [0.16, 0.24, 0.45] });
        drawTextBlock(ctx, resource.link, { size: 9, color: [0.15, 0.36, 0.7], font: "italic" });
      });
      ctx.y -= 6;
    }
  });

  drawSectionTitle(ctx, "Checklist de Implementação");
  drawBulletList(ctx, implementationChecklist);

  drawSectionTitle(ctx, "Stack de Ferramentas Essenciais");
  toolStack.forEach((group) => {
    drawTextBlock(ctx, group.category, { font: "bold" });
    drawBulletList(ctx, group.items, { marker: "•" });
  });

  drawSectionTitle(ctx, "Próximos Passos");
  drawBulletList(ctx, [
    "Configure rotinas semanais para revisar performance, ajustar prompts de automação e documentar aprendizados.",
    "Atualize templates e bibliotecas de assets visuais/sonoros a cada mês para manter o canal alinhado às tendências.",
    "Implemente testes A/B em hooks, formatos e CTAs em ciclos quinzenais para escalar alcance e monetização.",
    "Repita o blueprint em novos nichos ou idiomas após validar o primeiro canal e padronize a operação em SOPs."
  ]);

  drawTextBlock(ctx, "Mantenha o fluxo automatizado revisando APIs, modelos de IA e integrações para garantir estabilidade e performance.", {
    size: 10,
    font: "italic",
    color: [0.34, 0.37, 0.42]
  });

  const bytes = await ctx.doc.save();
  return bytes;
}

export async function GET() {
  const pdfBytes = await buildPdf();
  const arrayBuffer = pdfBytes.buffer.slice(
    pdfBytes.byteOffset,
    pdfBytes.byteOffset + pdfBytes.byteLength
  );

  return new NextResponse(arrayBuffer as ArrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=\"guia-canal-automatico-shorts.pdf\"",
      "Content-Length": pdfBytes.length.toString()
    }
  });
}
