import {useEffect, useState} from 'react';
import * as pdfjsLib from 'pdfjs-dist';

export interface PdfThumbnailsState {
  thumbnails: Record<number, string>;
  loading: boolean;
}

/**
 * Incrementally render PDF page thumbnails locally in browser memory.
 */
export function usePdfThumbnails(
  file: File | null,
  pageCount: number,
  maxSize = 280,
): PdfThumbnailsState {
  const fileKey = file ? `${file.name}:${file.size}:${file.lastModified}:${pageCount}:${maxSize}` : '';
  const [state, setState] = useState<{
    key: string;
    map: Record<number, string>;
    done: boolean;
  }>({key: '', map: {}, done: true});

  useEffect(() => {
    if (!file || pageCount <= 0) {
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const buffer = await file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({data: buffer}).promise;
        const limit = Math.min(doc.numPages, pageCount);

        for (let i = 1; i <= limit; i++) {
          if (cancelled) return;
          const page = await doc.getPage(i);
          const baseViewport = page.getViewport({scale: 1});
          const scale = Math.min(maxSize / baseViewport.width, maxSize / baseViewport.height, 1.5);
          const viewport = page.getViewport({scale});

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));

          await page.render({canvas, viewport}).promise;
          if (cancelled) return;

          const dataUrl = canvas.toDataURL('image/png', 0.85);
          setState(prev => ({
            key: fileKey,
            map: prev.key === fileKey ? {...prev.map, [i - 1]: dataUrl} : {[i - 1]: dataUrl},
            done: i === limit,
          }));
        }
      } catch {
        if (!cancelled) {
          setState({key: fileKey, map: {}, done: true});
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file, pageCount, maxSize, fileKey]);

  const isCurrent = Boolean(fileKey) && state.key === fileKey;
  return {
    thumbnails: isCurrent ? state.map : {},
    loading: Boolean(file && pageCount > 0) && !(isCurrent && state.done),
  };
}
