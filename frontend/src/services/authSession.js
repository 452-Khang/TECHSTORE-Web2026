import { useSyncExternalStore } from 'react';
import { saveCouponCode } from './couponApi.js';

const storageKey = 'techstore.auth';

export function isAuthSession(value) {
  return typeof value?.token === 'string' && Boolean(value.token.trim())
    && typeof value?.user?.fullName === 'string' && Boolean(value.user.fullName.trim());
}

function readStoredSession() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(storageKey));
    return isAuthSession(stored) ? stored : null;
  } catch {
    return null;
  }
}

let session = readStoredSession();
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function notify() {
  listeners.forEach((listener) => listener());
}

export function saveAuthSession(value) {
  // Lưu thành công trước khi cập nhật UI; mật khẩu không thuộc dữ liệu phiên.
  const nextSession = { token: value.token, user: value.user };
  sessionStorage.setItem(storageKey, JSON.stringify(nextSession));
  saveCouponCode('');
  session = nextSession;
  notify();
}

export function clearAuthSession(expectedToken) {
  // Một request đăng xuất cũ không được xóa phiên đăng nhập mới hơn.
  if (session?.token !== expectedToken) return false;
  sessionStorage.removeItem(storageKey);
  saveCouponCode('');
  session = null;
  notify();
  return true;
}

export function useAuthSession() {
  return useSyncExternalStore(subscribe, () => session, () => null);
}
