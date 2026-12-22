const TIME_ZONE = "Asia/Jakarta";

// Mendapatkan tanggal sekarang dalam format YYYY-MM-DD.
function getTodayDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
}

// Mengurangi satu bulan kalender dengan memperhatikan akhir bulan.
function subtractOneMonth(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  const targetMonthIndex = month - 2;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;

  const lastDay = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();

  const targetDay = Math.min(day, lastDay);

  return [
    targetYear,
    String(normalizedMonth + 1).padStart(2, "0"),
    String(targetDay).padStart(2, "0"),
  ].join("-");
}

// Memvalidasi format dan tanggal sebenarnya.
function isValidDateString(value) {
  if (typeof value !== "string") {
    return false;
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

// Memastikan tanggal akhir tidak lebih dari satu bulan setelah tanggal awal.
function isWithinOneMonth(startDate, endDate) {
  const [year, month, day] = startDate.split("-").map(Number);

  const targetMonthIndex = month - 1 + 1;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const targetMonth = targetMonthIndex % 12;

  const lastDay = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();

  const targetDay = Math.min(day, lastDay);

  const maximumDate = [
    targetYear,
    String(targetMonth + 1).padStart(2, "0"),
    String(targetDay).padStart(2, "0"),
  ].join("-");

  return endDate <= maximumDate;
}

// Mendapatkan periode default satu bulan terakhir.
function getDefaultDateRange() {
  const endDate = getTodayDate();

  return {
    startDate: subtractOneMonth(endDate),
    endDate,
  };
}

export {
  getTodayDate,
  subtractOneMonth,
  isValidDateString,
  isWithinOneMonth,
  getDefaultDateRange,
};
