import type { VehicleType } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit);
}

export function formatBdt(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) return '—';
  const rounded = showDecimals
    ? Number.isInteger(amount)
      ? String(amount)
      : amount.toFixed(1)
    : String(Math.round(amount));
  return `৳${toBnDigits(rounded)}`;
}

export function formatPerPersonBdt(amount: number): string {
  if (!Number.isFinite(amount)) return '—';
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2).replace(/\.?0+$/, '');
  return `৳${toBnDigits(formatted)}`;
}

export function formatKm(km: number | null): string {
  if (km === null || !Number.isFinite(km)) return 'তথ্য নেই';
  return `${toBnDigits(km.toFixed(2))} কিমি`;
}

export function formatBnTime(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  let period = 'সকাল';
  if (h >= 12 && h < 16) period = 'দুপুর';
  else if (h >= 16 && h < 18) period = 'বিকাল';
  else if (h >= 18 && h < 20) period = 'সন্ধ্যা';
  else if (h >= 20 || h < 5) period = 'রাত';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const mm = String(m).padStart(2, '0');
  return `${period} ${toBnDigits(h12)}:${toBnDigits(mm)}`;
}

export function getVehicleLabel(vehicle: VehicleType): string {
  switch (vehicle) {
    case 'rickshaw':
      return 'রিকশা';
    case 'cng':
      return 'CNG';
    case 'bike':
      return 'বাইক';
  }
}

export function getVehicleMaxSeats(vehicle: VehicleType): number {
  switch (vehicle) {
    case 'rickshaw':
      return 3;
    case 'cng':
      return 5;
    case 'bike':
      return 2;
  }
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  const future = new Date(now.getTime() + 15 * 60 * 1000);
  const h = String(future.getHours()).padStart(2, '0');
  const m = String(Math.ceil(future.getMinutes() / 5) * 5 % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function getRelativeBnTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const hh = date.getHours();
  const mm = String(date.getMinutes()).padStart(2, '0');
  const period = hh < 12 ? 'সকাল' : hh < 16 ? 'দুপুর' : hh < 19 ? 'বিকাল' : 'রাত';
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${period} ${toBnDigits(h12)}:${toBnDigits(mm)}`;
}

export function normalizeBnText(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[().,।]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/গেইট/g, 'গেট')
    .replace(/সায়েন্স/g, 'সাইন্স')
    .replace(/দীপংকর/g, 'দীপঙ্কর')
    .replace(/২নং/g, '২ নং')
    .replace(/১নং/g, '১ নং')
    .replace(/৩নং/g, '৩ নং');
}
