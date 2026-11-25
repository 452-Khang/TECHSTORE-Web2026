import { orderStatusLabels } from './orderStatus.js';

const apiBaseUrl = (import.meta.env?.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export class AdminStatisticsApiError extends Error {
  constructor(message, status = 0) { super(message); this.name = 'AdminStatisticsApiError'; this.status = status; }
}

function utcDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return new Date(NaN);
  return new Date(/(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : `${value}Z`);
}

function normalizeOverview(data) {
  const invalid = () => new AdminStatisticsApiError('Dữ liệu thống kê chưa hợp lệ. Vui lòng tải lại.');
  const integer = (value, min = 0) => Number.isSafeInteger(value) && value >= min;
  if (!data || !Array.isArray(data.monthlyRevenue) || data.monthlyRevenue.length !== 12 || !Array.isArray(data.topProducts)
    || data.topProducts.length > 5 || !Array.isArray(data.ordersByStatus)) throw invalid();
  const start = utcDate(data.periodStart), end = utcDate(data.periodEnd);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end < start || start.getUTCDate() !== 1
    || start.getUTCHours() !== 0 || start.getUTCMinutes() !== 0 || start.getUTCSeconds() !== 0) throw invalid();
  const firstMonth = start.getUTCFullYear() * 12 + start.getUTCMonth();
  if (end.getUTCFullYear() * 12 + end.getUTCMonth() !== firstMonth + 11) throw invalid();
  const monthlyRevenue = data.monthlyRevenue.map((item, index) => {
    if (!item || !integer(item.year, 1) || item.year > 9999 || !integer(item.month, 1) || item.month > 12
      || item.year * 12 + item.month - 1 !== firstMonth + index || !Number.isFinite(item.revenue)
      || item.revenue < 0 || item.revenue > Number.MAX_SAFE_INTEGER) throw invalid();
    return { year: item.year, month: item.month, revenue: item.revenue };
  });
  const topProducts = data.topProducts.map(item => {
    if (!item || !integer(item.productId, 1) || typeof item.productName !== 'string' || !item.productName.trim() || !integer(item.quantitySold, 1)) throw invalid();
    return { productId: item.productId, productName: item.productName, quantitySold: item.quantitySold };
  });
  const ordersByStatus = data.ordersByStatus.map(item => {
    if (!item || typeof item.code !== 'string' || !item.code.trim() || typeof item.status !== 'string' || !item.status.trim() || !integer(item.count)) throw invalid();
    return { code: item.code, status: item.status, count: item.count };
  });
  if (new Set(topProducts.map(item => item.productId)).size !== topProducts.length
    || new Set(ordersByStatus.map(item => item.code)).size !== ordersByStatus.length
    || Object.keys(orderStatusLabels).some(code => !ordersByStatus.some(item => item.code === code))
    || !integer(ordersByStatus.reduce((sum, item) => sum + item.count, 0))
    || monthlyRevenue.reduce((sum, item) => sum + item.revenue, 0) > Number.MAX_SAFE_INTEGER) throw invalid();
  return { monthlyRevenue, topProducts, ordersByStatus, periodStart: start.toISOString(), periodEnd: end.toISOString() };
}

export async function getAdminStatistics(token, signal) {
  if (!token?.trim()) throw new AdminStatisticsApiError('Vui lòng đăng nhập bằng tài khoản quản trị.', 401);
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15000)]) : AbortSignal.timeout(15000);
  let response, payload;
  try {
    response = await fetch(`${apiBaseUrl}/admin/statistics/overview`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }, cache: 'no-store', signal: requestSignal,
    });
    payload = await response.json().catch(error => { if (requestSignal.aborted) throw error; return null; });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AdminStatisticsApiError('Không thể kết nối để tải thống kê. Vui lòng thử lại.');
  }
  if (response.status === 401) throw new AdminStatisticsApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  if (response.status === 403) throw new AdminStatisticsApiError('Chỉ quản trị viên mới được xem thống kê.', 403);
  if (!response.ok) throw new AdminStatisticsApiError('Chưa thể tải thống kê. Vui lòng thử lại.', response.status);
  return normalizeOverview(payload);
}
