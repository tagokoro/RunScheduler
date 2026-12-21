export const formatDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

export const parseDateString = (dateString: string) => {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day);
};

const japaneseDateFormat = new Intl.DateTimeFormat("ja-JP", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export const formatJapaneseDate = (dateString: string) =>
  japaneseDateFormat.format(parseDateString(dateString));

export const formatCalendarDateString = (date: Date) =>
  formatDateString(date).replaceAll("-", "");

export const addDaysToDateString = (dateString: string, days: number) => {
  const date = parseDateString(dateString);

  date.setDate(date.getDate() + days);

  return date;
};

// The product uses Japan dates for plans, completion and daily statistics.
export const trainingToday = (now = new Date()) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);

export function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
