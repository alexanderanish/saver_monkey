/**
 * Format paise amount to Indian rupee display string.
 * Uses the Indian numbering system (lakhs, crores).
 *
 * Examples:
 *   formatINR(150000) => "1,500"
 *   formatINR(1200000000) => "1,20,00,000"
 *   formatINR(0) => "0"
 */
export function formatINR(paise: number): string {
  const rupees = Math.round(paise / 100);
  if (rupees < 0) return `-${formatINR(-paise)}`;

  const str = rupees.toString();
  if (str.length <= 3) return str;

  // Indian grouping: last 3 digits, then groups of 2
  const last3 = str.slice(-3);
  const rest = str.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${grouped},${last3}`;
}

/**
 * Short format for large amounts: "1.2L", "50K", "1.5Cr"
 */
export function formatINRShort(paise: number): string {
  const rupees = paise / 100;
  if (rupees >= 10000000) return `${(rupees / 10000000).toFixed(1)}Cr`;
  if (rupees >= 100000) return `${(rupees / 100000).toFixed(1)}L`;
  if (rupees >= 1000) return `${(rupees / 1000).toFixed(1)}K`;
  return Math.round(rupees).toString();
}

/** Convert rupee input string to paise */
export function rupeesToPaise(rupees: string | number): number {
  const num = typeof rupees === "string" ? parseFloat(rupees.replace(/,/g, "")) : rupees;
  return Math.round(num * 100);
}
