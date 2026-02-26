# Настройка Google OAuth 2.0

## Проблема: Ошибка `origin_mismatch`

Эта ошибка возникает, когда домен приложения не зарегистрирован в Google Cloud Console.

## Решение: Настройка в Google Cloud Console

### Шаг 1: Откройте Google Cloud Console

1. Перейдите на https://console.cloud.google.com/
2. Выберите проект с OAuth клиентом `505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com`

### Шаг 2: Настройте Authorized JavaScript origins

1. Перейдите в **APIs & Services** → **Credentials**
2. Найдите OAuth 2.0 Client ID: `505669149554-oals51cp64aq1bcplg8rkmr1hlfn1fne.apps.googleusercontent.com`
3. Нажмите на него для редактирования
4. В разделе **Authorized JavaScript origins** добавьте следующие origins:

#### Для Development:
```
http://localhost:5150
http://127.0.0.1:5150
http://localhost:5173
http://127.0.0.1:5173
```

#### Для Production:
```
https://your-production-domain.com
https://www.your-production-domain.com
```

### Шаг 3: Настройте Authorized redirect URIs (если требуется)

Если используется redirect flow, добавьте:
```
http://localhost:5150
https://your-production-domain.com
```

### Шаг 4: Сохраните изменения

Нажмите **Save** и подождите несколько минут, пока изменения применятся.

## Проверка

После настройки:
1. Очистите кеш браузера
2. Перезагрузите страницу
3. Попробуйте войти через Google снова

## Важные замечания

- Изменения в Google Cloud Console могут применяться до 5 минут
- Убедитесь, что используете правильный Client ID
- Для production обязательно используйте HTTPS
- Не используйте `localhost` в production настройках

## Дополнительная информация

- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Google Identity Services Documentation](https://developers.google.com/identity/sign-in/web/sign-in)

