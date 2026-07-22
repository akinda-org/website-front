# Google OAuth Fix - Повторная авторизация после logout

## Проблема

После первого успешного входа через Google, при повторной попытке авторизации после logout возникала ошибка:
```
Ошибка 400: redirect_uri_mismatch
```

## Причина

1. **FedCM vs OAuth Redirect**: При первом входе работает FedCM (Google Identity Services), при повторном - fallback на старый OAuth redirect flow
2. **Неверный redirect_uri**: Для OAuth redirect требуется правильно настроенный redirect_uri в зависимости от окружения
3. **Не сбрасывалось состояние Google SDK**: После logout состояние One Tap не очищалось

## Решение

### 1. Динамический redirect_uri в зависимости от окружения

```typescript
const getRedirectUri = () => {
  const currentHost = window.location.origin;
  
  // Production
  if (currentHost.includes('akinda.io')) {
    return "https://api.akinda.io/api/v1/auth/google/callback";
  }
  
  // Development
  return "http://localhost:5173/auth/google/callback";
};
```

### 2. Cleanup Google SDK при logout

Добавлен механизм очистки состояния Google SDK через custom event:

**В `useGoogleSignIn.tsx`:**
```typescript
const cleanup = useCallback(() => {
  if (window.google?.accounts?.id) {
    try {
      window.google.accounts.id.cancel();
      window.google.accounts.id.disableAutoSelect();
    } catch (error) {
      console.error("Error cleaning up Google SDK:", error);
    }
  }
  setIsLoading(false);
}, []);

// Слушаем событие logout
useEffect(() => {
  const handleLogout = () => cleanup();
  window.addEventListener("auth:logout", handleLogout);
  return () => window.removeEventListener("auth:logout", handleLogout);
}, [cleanup]);
```

**В `AuthProvider.tsx`:**
```typescript
const handleLogout = () => {
  logout();
  setUser(null);
  setTokenState(null);
  
  // Диспатчим событие для очистки Google SDK
  window.dispatchEvent(new Event("auth:logout"));
};
```

### 3. Улучшенный error handling и логирование

- Добавлено подробное логирование для отладки
- Сброс состояния SDK перед каждой новой попыткой
- Улучшенная обработка fallback на redirect flow

### 4. Настройка Google Console

**Важно!** В Google Cloud Console необходимо добавить оба redirect URI:

1. Для production: `https://api.akinda.io/api/v1/auth/google/callback`
2. Для development: `http://localhost:5173/auth/google/callback`

#### Как добавить:

1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/)
2. Выберите проект
3. APIs & Services → Credentials
4. Найдите OAuth 2.0 Client ID
5. В разделе "Authorized redirect URIs" добавьте оба URL
6. Сохраните изменения

## Тестирование

Для проверки исправления:

1. ✅ Войдите через Google (первый раз)
2. ✅ Выполните logout
3. ✅ Попробуйте войти снова через Google
4. ✅ Проверьте консоль на наличие логов
5. ✅ Убедитесь что авторизация проходит успешно

## Диагностика

Если проблема сохраняется, проверьте в консоли браузера:

```javascript
// При клике на "Sign in with Google" должны появиться логи:
"Google Sign In initiated" { isInAppBrowser: false, isReady: true, hasGoogleSDK: true }
"One Tap notification:" { isDisplayed: false, isNotDisplayed: true, ... }
```

Если `isNotDisplayed: true` - это нормально для повторного входа, система автоматически переключится на redirect flow.

## Изменённые файлы

- `src/hooks/useGoogleSignIn.tsx` - основная логика Google Auth
- `src/api/auth/AuthProvider.tsx` - добавлен dispatch события logout
- `GOOGLE_AUTH_FIX.md` - эта документация

## Дополнительные улучшения

1. **Fallback стратегия**: Автоматическое переключение на OAuth redirect при проблемах с FedCM
2. **Логирование**: Подробные логи для отладки в консоли
3. **Cleanup**: Правильная очистка состояния SDK
4. **Environment-aware**: Автоматический выбор redirect_uri

