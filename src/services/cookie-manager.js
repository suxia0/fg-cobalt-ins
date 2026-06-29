import config from '../config.js';

let cachedCookie = null;

/**
 * Get Instagram cookie
 */
export function getCookie() {
  if (cachedCookie) {
    return cachedCookie;
  }

  if (config.instagramCookie) {
    cachedCookie = config.instagramCookie;
    return cachedCookie;
  }

  return null;
}

/**
 * Update cached cookie
 */
export function updateCookie(newCookie) {
  if (newCookie) {
    cachedCookie = newCookie;
  }
}

/**
 * Parse cookie string to object
 */
export function parseCookieString(cookieStr) {
  if (!cookieStr) return {};

  const cookies = {};
  cookieStr.split(';').forEach(cookie => {
    const [key, value] = cookie.trim().split('=');
    if (key && value) {
      cookies[key] = decodeURIComponent(value);
    }
  });

  return cookies;
}

/**
 * Build cookie header
 */
export function buildCookieHeader(cookies) {
  if (!cookies || Object.keys(cookies).length === 0) {
    return '';
  }

  return Object.entries(cookies)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('; ');
}
