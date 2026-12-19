export interface EthiopianDateParts {
  year: number;
  month: number; // 1..13
  day: number; // 1..30 (or 5/6 for Pagume)
  monthAmharic: string;
  monthEnglish: string;
}

export const ETHIOPIAN_MONTHS_AMHARIC = [
  'መስከረም',
  'ጥቅምት',
  'ኅዳር',
  'ታኅሣሥ',
  'ጥር',
  'የካቲት',
  'መጋቢት',
  'ሚያዝያ',
  'ግንቦት',
  'ሰኔ',
  'ሐምሌ',
  'ነሐሴ',
  'ጳጉሜን',
];

export const ETHIOPIAN_MONTHS_ENGLISH = [
  'Meskerem',
  'Tikimt',
  'Hidar',
  'Tahsas',
  'Tir',
  'Yekatit',
  'Megabit',
  'Miazia',
  'Ginbot',
  'Sene',
  'Hamle',
  'Nehase',
  'Pagume',
];

// Accurate Gregorian -> Julian Day Number
function gregorianToJDN(year: number, month: number, day: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return (
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045
  );
}

// Accurate JDN -> Ethiopian Calendar (Ethiopic Epoch JD = 1724220.5 -> integer 1724221)
const ETHIOPIC_EPOCH_JDN = 1724221;

export function toEthiopianDate(dateInput: Date | string): EthiopianDateParts {
  const d = typeof dateInput === 'string' ? parseISODate(dateInput) : dateInput;
  const jdn = gregorianToJDN(d.getFullYear(), d.getMonth() + 1, d.getDate());
  const r = (jdn - ETHIOPIC_EPOCH_JDN) % 1461;
  const n = (r % 365) + 365 * Math.floor(r / 1460);
  const year =
    4 * Math.floor((jdn - ETHIOPIC_EPOCH_JDN) / 1461) +
    Math.floor(r / 365) -
    Math.floor(r / 1460) +
    1;
  const month = Math.floor(n / 30) + 1;
  const day = (n % 30) + 1;

  return {
    year,
    month,
    day,
    monthAmharic: ETHIOPIAN_MONTHS_AMHARIC[month - 1] ?? 'ጳጉሜን',
    monthEnglish: ETHIOPIAN_MONTHS_ENGLISH[month - 1] ?? 'Pagume',
  };
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return new Date();
  return new Date(y, m - 1, d);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatGregorianShort(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? parseISODate(dateInput) : dateInput;
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
    .format(d)
    .replace(',', ',');
}

export function formatEthiopianAmharic(dateInput: Date | string): string {
  const eth = toEthiopianDate(dateInput);
  return `${eth.monthAmharic} ${eth.day}, ${eth.year}`;
}

export function formatEthiopianShort(dateInput: Date | string): string {
  const eth = toEthiopianDate(dateInput);
  return `${eth.monthAmharic} ${eth.day}`;
}

export function formatDualDateLine(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? parseISODate(dateInput) : dateInput;
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short' }).format(d);
  const day = d.getDate();
  const month = new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(d);
  const year = d.getFullYear();
  return `${weekday}, ${day} ${month} ${year} • ${formatEthiopianAmharic(d)}`;
}

export function getGreeting(date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning,';
  if (hour < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export function daysUntil(targetISO: string, fromDate = new Date()): number {
  const target = parseISODate(targetISO);
  const start = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate()
  );
  const diffMs = target.getTime() - start.getTime();
  return Math.round(diffMs / 86400000);
}

export function getWeekdayKey(dateInput: Date | string): 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | null {
  const d = typeof dateInput === 'string' ? parseISODate(dateInput) : dateInput;
  const map: Record<number, 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'> = {
    1: 'Mon',
    2: 'Tue',
    3: 'Wed',
    4: 'Thu',
    5: 'Fri',
  };
  return map[d.getDay()] ?? null;
}

export function isWeekend(dateInput: Date | string): boolean {
  const d = typeof dateInput === 'string' ? parseISODate(dateInput) : dateInput;
  const day = d.getDay();
  return day === 0 || day === 6;
}

export function addDaysISO(baseISO: string, offset: number): string {
  const d = parseISODate(baseISO);
  d.setDate(d.getDate() + offset);
  return toISODate(d);
}
