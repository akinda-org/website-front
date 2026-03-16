/**
 * Store for tab access token received from trackTabAccess API.
 * Used to pass X-Tab-Access-Token header in subsequent requests within tabs.
 */
let tabAccessToken: string | null = null;

export const setTabAccessToken = (token: string | null): void => {
  tabAccessToken = token;
  console.debug("[TabAccess] Token", token ? `set: ${token.slice(0, 8)}...` : "cleared");
};

export const getTabAccessToken = (): string | null => tabAccessToken;
