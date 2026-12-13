// PDF Processing Utilities
import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker locally for offline client-side rendering
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

export interface PDFPageInfo {
  index: number;
  width: number;
  height: number;
  rotation: number;
}

export interface PDFInfo {
  pages: PDFPageInfo[];
  pageCount: number;
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDate?: Date;
  modificationDate?: Date;
}

/**
 * Get PDF info including page count and metadata
 */
export async function getPDFInfo(file: File): Promise<PDFInfo> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const pdfjs = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages: PDFPageInfo[] = [];
  for (let i = 1; i <= pdfjs.numPages; i++) {
    const page = await pdfjs.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    // Get rotation from viewport or page
    const pageWithRotate = page as {rotate?: number};
    const rotation = pageWithRotate.rotate || viewport.rotation || 0;
    pages.push({
      index: i - 1,
      width: viewport.width,
      height: viewport.height,
      rotation,
    });
  }

  // pdf-lib doesn't expose getMetadata directly; use pdfjs for metadata
  const metadata = await pdfjs.getMetadata?.();
  const metadataList = metadata?.info as Record<string, string | undefined>[] | undefined;
  const info = metadataList?.[0] ?? {};

  return {
    pages,
    pageCount: pdf.getPageCount(),
    title: info.Title,
    author: info.Author,
    subject: info.Subject,
    keywords: info.Keywords,
    creator: info.Creator,
    producer: info.Producer,
    creationDate: info.CreationDate ? new Date(info.CreationDate) : undefined,
    modificationDate: info.ModDate ? new Date(info.ModDate) : undefined,
  };
}

/**
 * Render a PDF page to a canvas/image
 */
export async function renderPDFPage(file: File, pageIndex: number, scale = 1.5): Promise<HTMLCanvasElement> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const page = await pdf.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;

  await page.render({ canvas, viewport }).promise;
  return canvas;
}

/**
 * Generate thumbnail for a PDF page
 */
export async function generatePDFThumbnail(file: File, pageIndex: number, maxSize = 200): Promise<string> {
  const canvas = await renderPDFPage(file, pageIndex, 1);
  const scale = Math.min(maxSize / canvas.width, maxSize / canvas.height, 1);

  const thumbCanvas = document.createElement('canvas');
  const ctx = thumbCanvas.getContext('2d')!;
  thumbCanvas.width = canvas.width * scale;
  thumbCanvas.height = canvas.height * scale;
  ctx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);

  return thumbCanvas.toDataURL('image/png', 0.8);
}

/**
 * Merge multiple PDF files
 */
export async function mergePDFs(files: File[]): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(page => mergedPdf.addPage(page));
  }

  const pdfBytes = await mergedPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Split PDF by page ranges
 */
export async function splitPDF(file: File, ranges: string): Promise<Blob[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const totalPages = pdf.getPageCount();

  // Parse ranges (e.g., "1-3,5,7-9")
  const pageIndices = parsePageRanges(ranges, totalPages);
  const groups = groupConsecutivePages(pageIndices);

  const results: Blob[] = [];

  for (const group of groups) {
    const newPdf = await PDFDocument.create();
    const pages = await newPdf.copyPages(pdf, group);
    pages.forEach(page => newPdf.addPage(page));
    const pdfBytes = await newPdf.save();
    results.push(new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }));
  }

  return results;
}

/**
 * Extract specific pages from PDF
 */
export async function extractPages(file: File, pageIndices: number[]): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const newPdf = await PDFDocument.create();

  const pages = await newPdf.copyPages(pdf, pageIndices);
  pages.forEach(page => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Delete pages from PDF
 */
export async function deletePages(file: File, pageIndicesToDelete: number[]): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const totalPages = pdf.getPageCount();

  const pagesToKeep = Array.from({ length: totalPages }, (_, i) => i)
    .filter(i => !pageIndicesToDelete.includes(i));

  const newPdf = await PDFDocument.create();
  const pages = await newPdf.copyPages(pdf, pagesToKeep);
  pages.forEach(page => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Rotate PDF pages
 */
export async function rotatePDF(
  file: File,
  rotations: Map<number, number>,
  rotateAll: boolean = false,
  allRotation: number = 0
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const totalPages = pdf.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    const page = pdf.getPage(i);
    let rotation = page.getRotation().angle;

    if (rotateAll) {
      rotation = (rotation + allRotation) % 360;
    } else if (rotations.has(i)) {
      rotation = (rotation + rotations.get(i)!) % 360;
    }

    page.setRotation(degrees(rotation));
  }

  const pdfBytes = await pdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Reorder PDF pages
 */
export async function reorderPDF(file: File, newOrder: number[]): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const newPdf = await PDFDocument.create();

  const pages = await newPdf.copyPages(pdf, newOrder);
  pages.forEach(page => newPdf.addPage(page));

  const pdfBytes = await newPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Organize PDF pages (reorder + rotate)
 */
export async function organizePDF(
  file: File,
  newOrder: number[],
  rotations: Map<number, number>
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const newPdf = await PDFDocument.create();

  const pages = await newPdf.copyPages(pdf, newOrder);

  pages.forEach((page, index) => {
    const originalIndex = newOrder[index];
    if (rotations.has(originalIndex)) {
      page.setRotation(degrees(rotations.get(originalIndex)!));
    }
    newPdf.addPage(page);
  });

  const pdfBytes = await newPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Add page numbers to PDF
 */
export async function addPageNumbers(
  file: File,
  options: {
    format: string;
    position: 'bottom-center' | 'bottom-left' | 'bottom-right' | 'top-center' | 'top-left' | 'top-right';
    startNumber: number;
    fontSize: number;
    color: string;
  }
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const totalPages = pdf.getPageCount();
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  const colorRGB = hexToRgb(options.color);

  for (let i = 0; i < totalPages; i++) {
    const page = pdf.getPage(i);
    const { width, height } = page.getSize();
    const pageNum = options.startNumber + i;
    const text = options.format.replace('{page}', pageNum.toString()).replace('{total}', totalPages.toString());
    const textWidth = font.widthOfTextAtSize(text, options.fontSize);

    let x: number, y: number;
    const margin = 30;

    switch (options.position) {
      case 'bottom-center':
        x = (width - textWidth) / 2;
        y = margin;
        break;
      case 'bottom-left':
        x = margin;
        y = margin;
        break;
      case 'bottom-right':
        x = width - textWidth - margin;
        y = margin;
        break;
      case 'top-center':
        x = (width - textWidth) / 2;
        y = height - margin - options.fontSize;
        break;
      case 'top-left':
        x = margin;
        y = height - margin - options.fontSize;
        break;
      case 'top-right':
        x = width - textWidth - margin;
        y = height - margin - options.fontSize;
        break;
    }

    page.drawText(text, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(colorRGB.r, colorRGB.g, colorRGB.b),
    });
  }

  const pdfBytes = await pdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Add watermark to PDF
 */
export async function addWatermark(
  file: File,
  options: {
    text: string;
    opacity: number;
    rotation: number;
    fontSize: number;
    color: string;
    position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  }
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const totalPages = pdf.getPageCount();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);

  const colorRGB = hexToRgb(options.color);

  for (let i = 0; i < totalPages; i++) {
    const page = pdf.getPage(i);
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, options.fontSize);
    const textHeight = options.fontSize;

    let x: number, y: number;

    switch (options.position) {
      case 'center':
        x = (width - textWidth) / 2;
        y = (height - textHeight) / 2;
        break;
      case 'top-left':
        x = 50;
        y = height - 50 - textHeight;
        break;
      case 'top-right':
        x = width - textWidth - 50;
        y = height - 50 - textHeight;
        break;
      case 'bottom-left':
        x = 50;
        y = 50;
        break;
      case 'bottom-right':
        x = width - textWidth - 50;
        y = 50;
        break;
    }

    page.drawText(options.text, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(colorRGB.r, colorRGB.g, colorRGB.b),
      opacity: options.opacity,
      rotate: degrees(options.rotation),
    });
  }

  const pdfBytes = await pdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Protect PDF with password
 * Note: pdf-lib doesn't support encryption directly.
 * This saves without encryption and logs a warning.
 */
export async function protectPDF(
  file: File,
  options: {
    userPassword: string;
    ownerPassword: string;
    permissions: {
      printing: boolean;
      modifying: boolean;
      copying: boolean;
      annotating: boolean;
      fillingForms: boolean;
      contentAccessibility: boolean;
      documentAssembly: boolean;
      highQualityPrint: boolean;
    };
  }
): Promise<Blob> {
  void options;
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);

  console.warn('Password protection requires server-side processing. This implementation saves without encryption.');

  const pdfBytes = await pdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Unlock PDF with password
 */
export async function unlockPDF(file: File, password: string): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  try {
    const loadOptions = {password} as Parameters<typeof PDFDocument.load>[1] & {password?: string};
    const pdf = await PDFDocument.load(arrayBuffer, loadOptions);
    const pdfBytes = await pdf.save();
    return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
  } catch (error) {
    throw new Error('Invalid password or corrupted PDF', {cause: error});
  }
}

/**
 * Edit PDF metadata
 */
export async function editMetadata(
  file: File,
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string;
    creator?: string;
    producer?: string;
    creationDate?: Date;
    modificationDate?: Date;
  }
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);

  if (metadata.title !== undefined) pdf.setTitle(metadata.title);
  if (metadata.author !== undefined) pdf.setAuthor(metadata.author);
  if (metadata.subject !== undefined) pdf.setSubject(metadata.subject);
  if (metadata.keywords !== undefined) pdf.setKeywords(metadata.keywords.split(',').map(k => k.trim()));
  if (metadata.creator !== undefined) pdf.setCreator(metadata.creator);
  if (metadata.producer !== undefined) pdf.setProducer(metadata.producer);
  if (metadata.creationDate !== undefined) pdf.setCreationDate(metadata.creationDate);
  if (metadata.modificationDate !== undefined) pdf.setModificationDate(metadata.modificationDate);

  const pdfBytes = await pdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Convert images to PDF
 */
export async function imagesToPDF(files: File[]): Promise<Blob> {
  const pdf = await PDFDocument.create();

  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    let image;

    if (file.type === 'image/png') {
      image = await pdf.embedPng(arrayBuffer);
    } else if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
      image = await pdf.embedJpg(arrayBuffer);
    } else {
      continue; // Skip unsupported formats
    }

    const page = pdf.addPage([image.width, image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: image.width,
      height: image.height,
    });
  }

  const pdfBytes = await pdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

/**
 * Convert PDF to images (JPG)
 */
export async function pdfToImages(file: File, format: 'jpeg' | 'png' = 'jpeg', quality = 0.9): Promise<Blob[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const results: Blob[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    await page.render({ canvas, viewport }).promise;

    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), `image/${format}`, quality);
    });

    results.push(blob);
  }

  return results;
}

/**
 * Compress PDF (basic - removes redundant objects, compresses streams)
 */
export async function compressPDF(file: File, level: 'low' | 'medium' | 'high'): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);

  // pdf-lib automatically compresses streams on save
  // The level parameter could control image quality in a more advanced implementation
  const pdfBytes = await pdf.save({
    useObjectStreams: level !== 'low',
    addDefaultPage: false,
  });

  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}

// Helper functions
function parsePageRanges(ranges: string, totalPages: number): number[] {
  const result: number[] = [];
  const parts = ranges.split(',');

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.includes('-')) {
      const [start, end] = trimmed.split('-').map(n => parseInt(n.trim(), 10));
      for (let i = start; i <= end && i <= totalPages; i++) {
        if (i >= 1) result.push(i - 1);
      }
    } else {
      const page = parseInt(trimmed, 10);
      if (page >= 1 && page <= totalPages) {
        result.push(page - 1);
      }
    }
  }

  return [...new Set(result)].sort((a, b) => a - b);
}

function groupConsecutivePages(pages: number[]): number[][] {
  if (pages.length === 0) return [];

  const groups: number[][] = [];
  let currentGroup: number[] = [pages[0]];

  for (let i = 1; i < pages.length; i++) {
    if (pages[i] === pages[i - 1] + 1) {
      currentGroup.push(pages[i]);
    } else {
      groups.push(currentGroup);
      currentGroup = [pages[i]];
    }
  }

  groups.push(currentGroup);
  return groups;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255,
  } : { r: 0, g: 0, b: 0 };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function validatePDFFile(file: File, maxSizeMB = 100): { valid: boolean; error?: string } {
  if (file.type !== 'application/pdf') {
    return { valid: false, error: 'File must be a PDF' };
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return { valid: false, error: `File size must be less than ${maxSizeMB}MB` };
  }
  return { valid: true };
}

export function validateImageFile(file: File, maxSizeMB = 50): { valid: boolean; error?: string } {
  if (!file.type.startsWith('image/')) {
    return { valid: false, error: 'File must be an image' };
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return { valid: false, error: `File size must be less than ${maxSizeMB}MB` };
  }
  return { valid: true };
}