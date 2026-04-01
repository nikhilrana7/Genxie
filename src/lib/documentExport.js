import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import { saveAs } from 'file-saver';

import { getPlainTextFromHtml } from './documentStats';

export function stripHtmlToText(html) {
  return getPlainTextFromHtml(html);
}

export async function exportHtmlToPdf(html, fileNameBase) {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 12;
  const margin = 30;

  let page = pdfDoc.addPage();
  let { width, height } = page.getSize();
  let yOffset = height - margin;

  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';

  const wrapText = (text, maxWidth, fnt, size) => {
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
    words.forEach((word) => {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const textWidth = fnt.widthOfTextAtSize(testLine, size);
      if (textWidth <= maxWidth) currentLine = testLine;
      else {
        lines.push(currentLine);
        currentLine = word;
      }
    });
    if (currentLine) lines.push(currentLine);
    return lines;
  };

  const addTextToPage = (text, options = {}) => {
    const { size = fontSize, listItem = false, extraSpacing = 0 } = options;
    const maxWidth = width - 2 * margin;
    yOffset -= extraSpacing;
    const lineHeight = size + 2;
    const textLines = wrapText(text, maxWidth, font, size);
    textLines.forEach((line) => {
      if (yOffset - lineHeight < margin) {
        page = pdfDoc.addPage();
        yOffset = height - margin;
      }
      page.drawText(listItem ? `• ${line}` : line, {
        x: margin + (listItem ? 10 : 0),
        y: yOffset,
        size,
        font,
        color: rgb(0, 0, 0),
      });
      yOffset -= lineHeight;
    });
  };

  Array.from(tmp.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const text = node.innerText?.trim();
      if (!text) return;
      switch (node.tagName) {
        case 'H1':
          addTextToPage(text, { size: 24, extraSpacing: 20 });
          yOffset -= 10;
          break;
        case 'H2':
          addTextToPage(text, { size: 20, extraSpacing: 15 });
          yOffset -= 8;
          break;
        case 'H3':
          addTextToPage(text, { size: 16, extraSpacing: 10 });
          yOffset -= 6;
          break;
        case 'P':
          addTextToPage(text, { extraSpacing: 5 });
          yOffset -= 4;
          break;
        case 'UL':
          Array.from(node.children).forEach((li) => {
            addTextToPage(li.innerText.trim(), { listItem: true, extraSpacing: 5 });
          });
          yOffset -= 6;
          break;
        default:
          break;
      }
    }
  });

  const pdfBytes = await pdfDoc.save();
  const safeName = `${fileNameBase || 'document'}.pdf`.replace(/[/\\?%*:|"<>]/g, '-');
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = safeName;
  link.click();
  URL.revokeObjectURL(link.href);
}

function parseHtmlToDocx(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';
  const children = [];
  Array.from(tmp.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) {
      switch (node.tagName) {
        case 'H1':
          children.push(
            new Paragraph({ children: [new TextRun({ text: node.innerText, bold: true, size: 32 })] })
          );
          break;
        case 'H2':
          children.push(
            new Paragraph({ children: [new TextRun({ text: node.innerText, bold: true, size: 28 })] })
          );
          break;
        case 'H3':
          children.push(
            new Paragraph({ children: [new TextRun({ text: node.innerText, bold: true, size: 24 })] })
          );
          break;
        case 'P':
          children.push(new Paragraph({ children: [new TextRun(node.innerText)] }));
          break;
        case 'UL':
          Array.from(node.children).forEach((li) => {
            children.push(new Paragraph({ children: [new TextRun(`• ${li.innerText}`)] }));
          });
          break;
        default:
          break;
      }
    }
  });
  return children;
}

export async function exportHtmlToDocx(html, fileNameBase) {
  const doc = new Document({
    sections: [{ children: parseHtmlToDocx(html) }],
  });
  const blob = await Packer.toBlob(doc);
  const safe = `${fileNameBase || 'document'}.docx`.replace(/[/\\?%*:|"<>]/g, '-');
  saveAs(blob, safe);
}

export function downloadPlainText(html, fileNameBase) {
  const text = stripHtmlToText(html);
  const safe = `${fileNameBase || 'document'}.txt`.replace(/[/\\?%*:|"<>]/g, '-');
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  saveAs(blob, safe);
}
