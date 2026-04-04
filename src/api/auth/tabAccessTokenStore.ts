let currentToken: string | null = null;

export const setTabToken = (token: string | null): void => {
  currentToken = token;
};

export const getTabAccessToken = (): string | null => currentToken;
