import type {ComponentType} from 'react';
import {
  PlusIcon,
  ScissorsIcon,
  ArrowsRightLeftIcon,
  ArrowPathIcon,
  TrashIcon,
  DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';

export type ToolCategory = 'Multi-file' | 'Pages' | 'Orientation';

export interface ToolDefinition {
  id: 'merge' | 'split' | 'organize' | 'rotate' | 'delete' | 'extract';
  name: string;
  shortName: string;
  description: string;
  inputSummary: string;
  outputSummary: string;
  engineSummary: string;
  category: ToolCategory;
  route: string;
  icon: ComponentType<{className?: string}>;
}

export const PDF_TOOLS: ToolDefinition[] = [
  {
    id: 'merge',
    name: 'Merge PDF',
    shortName: 'Merge',
    description: 'Combine multiple PDFs in the exact order you set.',
    inputSummary: '2 to 20 PDF files',
    outputSummary: 'Single combined PDF',
    engineSummary: 'pdf-lib page copy & stream assembly',
    category: 'Multi-file',
    route: '/tools/merge',
    icon: PlusIcon,
  },
  {
    id: 'split',
    name: 'Split PDF',
    shortName: 'Split',
    description: 'Separate every page or extract custom page ranges.',
    inputSummary: '1 PDF file, ranges or all pages',
    outputSummary: 'Multiple PDF files',
    engineSummary: 'pdf-lib range parser & splitter',
    category: 'Pages',
    route: '/tools/split',
    icon: ScissorsIcon,
  },
  {
    id: 'organize',
    name: 'Organize Pages',
    shortName: 'Organize',
    description: 'Reorder, rotate, and remove pages on a visual grid.',
    inputSummary: '1 PDF file',
    outputSummary: 'Rebuilt PDF in new page order',
    engineSummary: 'PDF.js sheet preview + pdf-lib rebuild',
    category: 'Pages',
    route: '/tools/organize',
    icon: ArrowsRightLeftIcon,
  },
  {
    id: 'rotate',
    name: 'Rotate PDF',
    shortName: 'Rotate',
    description: 'Turn individual pages or the whole document permanently.',
    inputSummary: '1 PDF file',
    outputSummary: 'PDF with updated page rotation flags',
    engineSummary: 'PDF.js preview + pdf-lib degrees transform',
    category: 'Orientation',
    route: '/tools/rotate',
    icon: ArrowPathIcon,
  },
  {
    id: 'delete',
    name: 'Delete Pages',
    shortName: 'Delete',
    description: 'Remove unwanted pages by clicking sheets or typing a range.',
    inputSummary: '1 PDF file',
    outputSummary: 'Trimmed PDF without removed sheets',
    engineSummary: 'PDF.js preview + pdf-lib page filter',
    category: 'Pages',
    route: '/tools/delete',
    icon: TrashIcon,
  },
  {
    id: 'extract',
    name: 'Extract Pages',
    shortName: 'Extract',
    description: 'Save selected pages into a standalone PDF document.',
    inputSummary: '1 PDF file',
    outputSummary: 'New PDF containing selected pages',
    engineSummary: 'PDF.js preview + pdf-lib page extraction',
    category: 'Pages',
    route: '/tools/extract',
    icon: DocumentDuplicateIcon,
  },
];
