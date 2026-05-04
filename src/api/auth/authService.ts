const STORAGE_KEY = "accessToken";

/**
 * Get access token from localStorage
 */
export const getAccessToken = (): string | null => {
  return localStorage.getItem(STORAGE_KEY);
};

/**
 * Set access token in localStorage
 */
export const setAccessToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(STORAGE_KEY, token);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
};

/**
 * Logout - clear all auth data from localStorage
 */
export const logout = () => {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("user");
};
