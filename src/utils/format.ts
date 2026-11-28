/**
 * Formatting helpers for file sizes and text display.
 */
export function formatFileSize(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) {
    return 'Ukuran tidak diketahui';
  }
  if (bytes === 0) {
    return '0 B';
  }

  const KB = 1024;
  const MB = KB * 1024;
  const GB = MB * 1024;

  if (bytes < KB) {
    return `${bytes} B`;
  }
  if (bytes < MB) {
    const value = bytes / KB;
    return `${value < 10 ? value.toFixed(1) : Math.round(value)} KB`;
  }
  if (bytes < GB) {
    const value = bytes / MB;
    return `${value < 10 ? value.toFixed(1) : value.toFixed(1).replace(/\.0$/, '')} MB`;
  }
  return `${(bytes / GB).toFixed(2)} GB`;
}

export function normalizeSingleLineInput(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

