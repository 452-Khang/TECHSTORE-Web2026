const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function request(token, path, options = {}) {
  const response = await fetch(`${apiBaseUrl}/admin/users${path}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}`, ...(options.body ? { 'Content-Type': 'application/json' } : {}) },
    cache: 'no-store',
    ...options,
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || 'Không thể xử lý yêu cầu người dùng.');
  return payload.data;
}

export const UserService = {
  list(keyword = '', page = 1, pageSize = 10, token, signal) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (keyword.trim()) params.set('keyword', keyword.trim());
    return request(token, `?${params}`, { signal });
  },
  setLocked(id, isLocked, token) {
    return request(token, `/${id}/lock`, { method: 'PATCH', body: JSON.stringify({ isLocked }) });
  },
};

export default UserService;
