export function parseDateRange(query = {}) {
  const endDate = query.endDate ? new Date(query.endDate) : new Date();
  const startDate = query.startDate ? new Date(query.startDate) : new Date(endDate.getTime() - 90 * 24 * 60 * 60 * 1000);

  return { startDate, endDate };
}

export function buildUserFilter(query = {}) {
  const where = {};

  if (query.segment && query.segment !== "All") where.segment = query.segment;
  if (query.geography && query.geography !== "All") where.geography = query.geography;
  if (query.device && query.device !== "All") where.device = query.device;
  if (query.channel && query.channel !== "All") where.acquisitionChannel = query.channel;

  return where;
}

export function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

export function monthKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function percent(numerator, denominator) {
  if (!denominator) return 0;
  return Number(((numerator / denominator) * 100).toFixed(2));
}
