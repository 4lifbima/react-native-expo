const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

function padTwo(value: number): string {
  return value.toString().padStart(2, '0');
}

/**
 * Formats an ISO timestamp into an explicit Indonesian date and time string.
 * Example: "20 Desember 2026, 23:59"
 */
export function formatDateTimeId(isoDateString: string): string {
  const parsed = new Date(isoDateString);
  if (Number.isNaN(parsed.getTime())) {
    return 'Tanggal tidak tersedia';
  }

  const day = parsed.getDate();
  const month = INDONESIAN_MONTHS[parsed.getMonth()] ?? '';
  const year = parsed.getFullYear();
  const hours = padTwo(parsed.getHours());
  const minutes = padTwo(parsed.getMinutes());

  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

/**
 * Formats an ISO timestamp into an explicit date-only string.
 * Example: "20 Desember 2026"
 */
export function formatDateOnlyId(isoDateString: string): string {
  const parsed = new Date(isoDateString);
  if (Number.isNaN(parsed.getTime())) {
    return 'Tanggal tidak tersedia';
  }

  const day = parsed.getDate();
  const month = INDONESIAN_MONTHS[parsed.getMonth()] ?? '';
  const year = parsed.getFullYear();

  return `${day} ${month} ${year}`;
}

