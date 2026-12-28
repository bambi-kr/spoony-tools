export function formatKRW(num: number): string {
  if (!Number.isFinite(num)) return '0';
  return Math.round(num).toLocaleString('ko-KR');
}

export function formatNum(num: number, maxDec = 2): string {
  if (!Number.isFinite(num)) return '0';
  return Number(num.toFixed(maxDec)).toLocaleString('ko-KR');
}

export function parseDigits(val: string, max = 1_000_000_000): number {
  const cleaned = String(val || '').replace(/[^\d]/g, '');
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.min(n, max) : 0;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  if (typeof document === 'undefined') return false;
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.top = '-9999px';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}
