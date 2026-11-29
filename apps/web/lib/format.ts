export function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateShort(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function formatRelative(value: string): string {
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.round(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  return formatDate(value);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'NEW':
      return 'New';
    case 'CONTACTED':
      return 'Contacted';
    case 'QUALIFIED':
      return 'Qualified';
    case 'WON':
      return 'Won';
    case 'LOST':
      return 'Lost';
    default:
      return status;
  }
}

export function toTagString(values?: string[] | null): string {
  return (values ?? []).join(', ');
}

export function fromTagString(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const NUMBER_WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
];

/** Used in editorial headings such as “Seven ways we get involved.” */
export function numberToWord(value: number): string {
  return NUMBER_WORDS[value] ?? String(value);
}

export function excerpt(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/[,;:.\s]+\S*$/, '')}…`;
}

function formatBdtAmount(minor: number): string {
  const taka = minor / 100;
  return taka.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Formats integer minor units (poisha) with the taka symbol. */
export function formatTaka(minor: number): string {
  return `BDT ${formatBdtAmount(minor)}`;
}

/** Formats integer minor units (poisha) with the BDT currency code. */
export function formatBdt(minor: number): string {
  return `BDT ${formatBdtAmount(minor)}`;
}

/** Parses a taka string ("125000", "125000.50") into integer poisha, or null. */
export function parseTaka(input: string): number | null {
  const value = Number.parseFloat(input);
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}
