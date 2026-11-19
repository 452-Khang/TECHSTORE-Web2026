import { isAuthSession, saveAuthSession } from './authSession.js';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const fieldNames = ['fullName', 'email', 'phone', 'address', 'password', 'confirmPassword', 'currentPassword', 'newPassword'];

export class AuthApiError extends Error {
  constructor(message, fieldErrors = {}, generalErrors = []) {
    super(message);
    this.name = 'AuthApiError';
    this.fieldErrors = fieldErrors;
    this.generalErrors = generalErrors;
  }
}

// Hỗ trợ cả ValidationProblemDetails của [ApiController] và { message, errors }.
function parseError(data, status) {
  const fieldErrors = {};
  const generalErrors = [];

  if (data?.errors && typeof data.errors === 'object') {
    for (const [key, value] of Object.entries(data.errors)) {
      const messages = (Array.isArray(value) ? value : [value])
        .filter((message) => typeof message === 'string' && message.trim());
      const lastKey = key.split('.').pop();
      const field = fieldNames.find((name) => name.toLowerCase() === lastKey.toLowerCase());
      if (field) {
        fieldErrors[field] = [...(fieldErrors[field] || []), ...messages];
      } else {
        generalErrors.push(...messages);
      }
    }
  }

  const fallback = status === 429
    ? 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.'
    : status >= 500
      ? 'Hệ thống đang bận. Vui lòng thử lại sau.'
      : 'Thông tin chưa hợp lệ. Vui lòng kiểm tra và thử lại.';
  const message = status < 500 && typeof data?.message === 'string' && data.message.trim()
    ? data.message
    : fallback;

  return new AuthApiError(message, fieldErrors, generalErrors);
}

async function postAuth(action, payload, signal, token) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}/auth/${action}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new AuthApiError(error.name === 'TimeoutError'
      ? 'Kết nối mất quá nhiều thời gian. Vui lòng thử lại.'
      : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }

  const data = await response.json().catch(() => null);
  if (action === 'logout' && response.status === 401) {
    return { message: 'Phiên đăng nhập đã kết thúc.' };
  }
  if (!response.ok || data?.success === false) throw parseError(data, response.status);
  if (!data || typeof data !== 'object') {
    throw new AuthApiError('Chưa nhận được kết quả từ máy chủ. Vui lòng thử lại.');
  }
  return data;
}

export function registerAccount(values, signal) {
  return postAuth('register', values, signal);
}

export async function loginAccount(values, signal) {
  const data = await postAuth('login', values, signal);
  if (!isAuthSession(data)) {
    throw new AuthApiError('Chưa nhận được thông tin đăng nhập. Vui lòng thử lại.');
  }

  try {
    saveAuthSession(data);
  } catch {
    throw new AuthApiError('Không thể lưu phiên đăng nhập. Vui lòng cho phép lưu dữ liệu trang web và thử lại.');
  }
  return data;
}

export function logoutAccount(token, signal) {
  return postAuth('logout', undefined, signal, token);
}

export async function getProfile(token, signal) {
  const data = await requestAuth('GET', 'profile', null, token, signal);
  return data.user;
}

export async function updateProfile(token, values, signal) {
  const data = await requestAuth('PUT', 'profile', values, token, signal);
  if (data.user) {
    const current = JSON.parse(sessionStorage.getItem('techstore.auth') || 'null');
    if (current?.token === token) {
      saveAuthSession({ token, user: { ...current.user, ...data.user } });
    }
  }
  return data;
}

export function changePassword(token, values, signal) {
  return requestAuth('POST', 'change-password', values, token, signal);
}

async function requestAuth(method, action, payload, token, signal) {
  let response;
  try {
    response = await fetch(`${apiBaseUrl}/auth/${action}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(payload ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(payload ? { body: JSON.stringify(payload) } : {}),
      signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new AuthApiError(error.name === 'TimeoutError'
      ? 'Kết nối mất quá nhiều thời gian. Vui lòng thử lại.'
      : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.');
  }

  const data = await response.json().catch(() => null);
  if (response.status === 401) {
    throw new AuthApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  }
  if (!response.ok || data?.success === false) throw parseError(data, response.status);
  return data;
}
