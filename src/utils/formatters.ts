export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `+91${digits.slice(1)}`;
  }
  if (raw.startsWith('+')) {
    return `+${digits}`;
  }
  return digits ? `+91${digits.slice(-10)}` : '';
}

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

export function maskPan(pan?: string): string {
  if (!pan || pan.length < 6) return 'Not Provided';
  return `${pan.slice(0, 3)}****${pan.slice(-3)}`;
}

/**
 * Computes statutory TDS in integer paise:
 * - If PAN missing/unverified -> 20% (2000 bps)
 * - If cumulative FY payout + current gross > Rs 20,000 (2,000,000 paise) -> 2% (200 bps)
 * - Otherwise 0%
 */
export function calculateStatutoryTdsPaise(
  grossPaise: number,
  fyCumulativePaise: number,
  hasValidPan: boolean
): { tdsPaise: number; ratePct: number; reason: string } {
  if (!hasValidPan) {
    const tdsPaise = Math.round((grossPaise * 2000) / 10000);
    return { tdsPaise, ratePct: 20, reason: '20% (No Verified PAN — Sec 206AA)' };
  }
  const thresholdPaise = 20000 * 100; // ₹20,000
  if (fyCumulativePaise + grossPaise > thresholdPaise) {
    const tdsPaise = Math.round((grossPaise * 200) / 10000);
    return { tdsPaise, ratePct: 2, reason: '2% (FY Cumulative > ₹20,000 — Sec 194C/H)' };
  }
  return { tdsPaise: 0, ratePct: 0, reason: '0% (Below ₹20,000 FY Threshold)' };
}

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
