/** "₦612,500". Kobo show only when there are any. `signed` adds "+" to money coming in. */
export const formatMoney = (amount: number, options: { signed?: boolean } = {}): string => {
  const abs = Math.abs(amount);
  const [whole, fraction] = abs.toFixed(Number.isInteger(abs) ? 0 : 2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const sign = amount < 0 ? "−" : options.signed && amount > 0 ? "+" : "";
  return `${sign}₦${grouped}${fraction ? `.${fraction}` : ""}`;
};

export const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
};

const DEFAULT_DATE_FMT = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const DEFAULT_MONTH_FMT = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

const fmtCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}:${JSON.stringify(options)}`;
  let fmt = fmtCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, options);
    fmtCache.set(key, fmt);
  }
  return fmt;
}

export const formatDate = (dateStr: string, options?: Intl.DateTimeFormatOptions): string => {
  const d = new Date(dateStr);
  return (options ? getFormatter("en-NG", options) : DEFAULT_DATE_FMT).format(d);
};

export const formatMonth = (monthStr: string, options?: Intl.DateTimeFormatOptions): string => {
  const [year, month] = monthStr.split("-");
  const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1);
  return (options ? getFormatter("en-US", options) : DEFAULT_MONTH_FMT).format(date);
};
