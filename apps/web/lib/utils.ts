import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Hàm kết hợp className Tailwind CSS an toàn
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Định dạng tiền tệ (mặc định VND). Nhận cả chuỗi số từ API (Decimal).
 */
export function formatCurrency(amount: number | string, currency: string = 'VND'): string {
  const n = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (isNaN(n)) return String(amount);
  try {
    return new Intl.NumberFormat(currency === 'VND' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency,
    }).format(n);
  } catch {
    return `${n.toLocaleString('vi-VN')} ${currency}`;
  }
}

/**
 * Định dạng ngày tháng (dd/mm/yyyy). Trả về '—' khi không có giá trị.
 */
export function formatDate(date: string | Date | null | undefined, locale: string = 'vi-VN'): string {
  if (!date) return '—';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(d);
}

/**
 * Ngày đã qua so với hiện tại
 */
export function isPast(date: string | null | undefined): boolean {
  return !!date && new Date(date) < new Date();
}

/**
 * Rút gọn chuỗi văn bản nếu vượt quá độ dài tối đa
 */
export function truncateText(text: string, maxLength: number = 50): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength)}...`;
}
