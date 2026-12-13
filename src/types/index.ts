// PDFGuru Type Definitions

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

export interface PDFTool {
  id: string;
  name: string;
  description: string;
  icon: string;
  route: string;
  category: 'merge' | 'split' | 'compress' | 'convert' | 'edit' | 'protect' | 'sign';
}

export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  preview?: string;
  pages?: number;
  error?: string;
  status?: 'pending' | 'processing' | 'complete' | 'error';
}

export interface ProcessingState {
  status: 'idle' | 'uploading' | 'processing' | 'success' | 'error';
  progress: number;
  message?: string;
  result?: Blob;
  error?: string;
}

export interface ToolConfig {
  [key: string]: unknown;
}

// Tool-specific configs
export interface MergeConfig {
  files: UploadedFile[];
}

export interface SplitConfig {
  file: UploadedFile | null;
  mode: 'ranges' | 'pages';
  ranges: string;
}

export interface CompressConfig {
  file: UploadedFile | null;
  level: 'low' | 'medium' | 'high';
}

export interface RotateConfig {
  file: UploadedFile | null;
  rotations: Map<number, number>; // page index -> rotation (0, 90, 180, 270)
  rotateAll: boolean;
  allRotation: number;
}

export interface OrganizeConfig {
  file: UploadedFile | null;
  pageOrder: number[]; // new order of page indices
  deletedPages: Set<number>;
}

export interface ProtectConfig {
  file: UploadedFile | null;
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

export interface UnlockConfig {
  file: UploadedFile | null;
  password: string;
}

export interface WatermarkConfig {
  file: UploadedFile | null;
  text: string;
  opacity: number;
  rotation: number;
  fontSize: number;
  color: string;
  position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}

export interface PageNumbersConfig {
  file: UploadedFile | null;
  format: string;
  position: 'bottom-center' | 'bottom-left' | 'bottom-right' | 'top-center' | 'top-left' | 'top-right';
  startNumber: number;
  fontSize: number;
  color: string;
}

export interface SignConfig {
  file: UploadedFile | null;
  signature: {
    type: 'draw' | 'upload' | 'text';
    data: string; // base64 for draw/upload, text for text
  };
  position: { x: number; y: number; page: number };
  size: { width: number; height: number };
}

export interface MetadataConfig {
  file: UploadedFile | null;
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: Date | null;
  modificationDate: Date | null;
}

export interface ConvertConfig {
  file: UploadedFile | null;
  format: 'word' | 'jpg' | 'png' | 'pdf';
  quality?: number;
  dpi?: number;
}