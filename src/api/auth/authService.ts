const COOKIE_NAME = "accessToken";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Set a cookie with the given name, value, and options
 */
const setCookie = (
  name: string,
  value: string,
  maxAge: number = COOKIE_MAX_AGE
) => {
  // Set cookie with SameSite=Lax to allow sending cookies on top-level navigations (like redirects)
  // Domain set to .akinda.io to allow sharing between test.akinda.io and api.akinda.io
  const expires = new Date(Date.now() + maxAge * 1000).toUTCString();

  // Determine domain dynamically based on current location
  const hostname = window.location.hostname;
  let domainAttribute = "";

  // If we are on a subdomain of akinda.io, set domain to .akinda.io
  if (hostname.endsWith("akinda.io")) {
    domainAttribute = "; domain=.akinda.io";
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax${domainAttribute}${window.location.protocol === "https:" ? "; Secure" : ""}`;
};

/**
 * Get a cookie value by name
 */
const getCookie = (name: string): string | null => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
  }
  return null;
};

/**
 * Delete a cookie by name
 */
const deleteCookie = (name: string) => {
  // Set cookie with past expiration date to delete it
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict${window.location.protocol === "https:" ? "; Secure" : ""}`;
};

/**
 * Get access token from cookies first, then fallback to localStorage
 */
export const getAccessToken = (): string | null => {
  // Try to get from cookie first
  const cookieToken = getCookie(COOKIE_NAME);
  if (cookieToken) {
    // Sync to localStorage for backward compatibility
    localStorage.setItem(COOKIE_NAME, cookieToken);
    return cookieToken;
  }

  // Fallback to localStorage
  const localToken = localStorage.getItem(COOKIE_NAME);
  if (localToken) {
    // Sync to cookie if found in localStorage
    setCookie(COOKIE_NAME, localToken);
    return localToken;
  }

  return null;
};

/**
 * Set access token in both cookies and localStorage
 */
export const setAccessToken = (token: string | null) => {
  if (token) {
    // Save to both cookie and localStorage
    setCookie(COOKIE_NAME, token);
    localStorage.setItem(COOKIE_NAME, token);
  } else {
    // Remove from both
    deleteCookie(COOKIE_NAME);
    localStorage.removeItem(COOKIE_NAME);
  }
};

/**
 * Logout - clear all auth data from both cookies and localStorage
 */
export const logout = () => {
  // Clear token from both storage methods
  deleteCookie(COOKIE_NAME);
  localStorage.removeItem(COOKIE_NAME);
  localStorage.removeItem("user");
  localStorage.clear();
};
