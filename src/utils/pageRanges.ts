/**
 * Parse a comma-separated 1-indexed page range string (e.g. "1-3, 5, 7-9")
 * into a Set of 0-indexed page numbers bounded by pageCount.
 */
export function parsePageRanges(value: string, pageCount: number): Set<number> {
  const result = new Set<number>();
  if (pageCount <= 0 || !value.trim()) return result;

  const segments = value.split(',').map(part => part.trim()).filter(Boolean);
  for (const segment of segments) {
    if (segment.includes('-')) {
      const [rawStart, rawEnd] = segment.split('-');
      const start = parseInt(rawStart.trim(), 10);
      const end = parseInt(rawEnd.trim(), 10);
      if (Number.isNaN(start) || Number.isNaN(end)) continue;
      const lo = Math.max(1, Math.min(start, end));
      const hi = Math.min(pageCount, Math.max(start, end));
      for (let page = lo; page <= hi; page++) {
        result.add(page - 1);
      }
    } else {
      const page = parseInt(segment, 10);
      if (!Number.isNaN(page) && page >= 1 && page <= pageCount) {
        result.add(page - 1);
      }
    }
  }

  return result;
}

/**
 * Format a Set of 0-indexed page numbers into compact sorted 1-indexed ranges.
 */
export function formatPageRanges(indices: Set<number>): string {
  const sorted = Array.from(indices).sort((a, b) => a - b).map(i => i + 1);
  if (sorted.length === 0) return '';

  const parts: string[] = [];
  let start = sorted[0];
  let end = sorted[0];

  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] === end + 1) {
      end = sorted[i];
    } else {
      parts.push(start === end ? `${start}` : `${start}-${end}`);
      start = sorted[i];
      end = sorted[i];
    }
  }
  parts.push(start === end ? `${start}` : `${start}-${end}`);
  return parts.join(', ');
}
