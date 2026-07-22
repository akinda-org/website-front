# Verify Email - Debugging Guide

## Проблема: После успешной верификации не переходит на главную страницу, срабатывает catch

### 🔍 Причины проблемы:

1. **Неправильная структура ответа API**

   - Ожидали: `res.data.user` и `res.data.session`
   - Реальность: API может вернуть `res.data.data.user` или `res.data.user`

2. **Отсутствие обработки разных форматов ответа**

   - Axios оборачивает ответ в `data`
   - API может дополнительно обернуть в `data`

3. **Недостаточная валидация данных**
   - Не проверялось наличие токена и user перед использованием

### ✅ Решение:

#### 1. Универсальная обработка ответа

```typescript
// API может вернуть { user, session } или { data: { user, session } }
const responseData = res.data.user ? res.data : res.data.data;
const { user: apiUser, session } = responseData;
```

#### 2. Валидация данных

```typescript
if (!accessToken) {
  console.error("No access token in response");
  throw new Error("Invalid response: missing access token");
}

if (!apiUser) {
  console.error("No user data in response");
  throw new Error("Invalid response: missing user data");
}
```

#### 3. Детальное логирование

```typescript
console.log("Verify email successful, setting auth data:", {
  token: accessToken.substring(0, 20) + "...",
  userId: apiUser.id,
  email: apiUser.email,
});
```

#### 4. Заполнение всех обязательных полей User

```typescript
const convertedUser: User = {
  ...apiUser,
  birth_date: apiUser.birth_date || "",
  company: apiUser.company || "",
  email_verified: apiUser.email_verified || false,
  // ... все остальные поля с fallback значениями
};
```

### 📊 Отладка:

**В консоли браузера проверьте:**

1. **При вводе OTP:**

```
Verifying email: user@example.com with OTP: 123456
```

2. **При успешной верификации в AuthProvider:**

```
Verify email successful, setting auth data: {
  token: "eyJhbGciOiJIUzI1NiIs...",
  userId: "user-id-123",
  email: "user@example.com"
}
User data set successfully in AuthProvider
```

3. **При успешной верификации в компоненте:**

```
Verification successful, navigating to home...
```

4. **При ошибке:**

```
Verification error details: {
  error: {...},
  response: {...},
  data: {...},
  message: "..."
}
```

### 🐛 Типичные ошибки и решения:

#### Ошибка: "Cannot read property 'user' of undefined"

**Причина:** API вернул `res.data.data` вместо `res.data`
**Решение:** Используем универсальную обработку `res.data.user ? res.data : res.data.data`

#### Ошибка: "Invalid response: missing token"

**Причина:** API не вернул токен в ответе
**Решение:** Проверьте endpoint `/auth/verify-email` на сервере

#### Ошибка: Редирект не происходит

**Причина:** Исключение выбрасывается до `navigate()`
**Решение:** Проверьте логи в консоли, все ошибки логируются

### 🔧 Тестирование:

1. Откройте DevTools (F12)
2. Перейдите на вкладку Console
3. Зарегистрируйтесь
4. Введите OTP код
5. Следите за логами в консоли

### 📝 Структура ответа API:

**Ожидаемый формат от `/auth/verify-email`:**

```json
{
  "message": "Email verified successfully",
  "session": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "...",
    "expires_at": "...",
    "user_id": "..."
  },
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "first_name": "John",
    "role_id": "role-123",
    "client_type_id": "client-123"
  }
}
```

**Или обернутый в data:**

```json
{
  "data": {
    "message": "...",
    "session": {...},
    "user": {...}
  }
}
```

### ✅ Checklist для проверки:

- [ ] Консоль показывает "Verifying email: ..."
- [ ] Нет ошибок в красном цвете в консоли
- [ ] Видно "Verify email successful, setting auth data"
- [ ] Видно "User data set successfully in AuthProvider"
- [ ] Видно "Verification successful, navigating to home..."
- [ ] Происходит редирект на главную страницу
- [ ] User авторизован (виден в AuthProvider)

### 🎯 Если проблема сохраняется:

1. Проверьте Network вкладку в DevTools
2. Найдите запрос `/auth/verify-email`
3. Проверьте Response
4. Сравните с ожидаемой структурой
5. Скопируйте полный response и отправьте в лог
