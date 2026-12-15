# Women in Tech Academy

Веб-платформа академии: выбор карьерного направления, обучение, AI-ментор, сообщество и карьерный центр.

**Сейчас готов этап 1:** регистрация, вход, сброс пароля, роли, профиль, список пользователей для администратора. Остальное описано в [docs/roadmap.md](docs/roadmap.md), устройство проекта в [docs/architecture.md](docs/architecture.md).

## Запуск

Нужны Node.js 22.12+ и Docker.

```sh
npm install
cp .env.example .env      # в PowerShell: Copy-Item .env.example .env
npm run services:up       # PostgreSQL (порт 5435) и Mailpit
npm run db:deploy         # применить миграции
npm run dev
```

| Адрес                               | Что там                                   |
| ----------------------------------- | ----------------------------------------- |
| http://localhost:5173               | Сайт                                      |
| http://localhost:5173/api/v1/health | Проверка API и базы                       |
| http://127.0.0.1:8025               | Mailpit: письма, отправленные приложением |

### Администратор

```sh
npm run admin:create -- --email you@example.com --name "Your Name"
```

Команда спросит пароль. Если аккаунт с таким email уже есть, она выдаст ему роль администратора и пароль не изменит.

## Команды

| Команда                              | Действие                                           |
| ------------------------------------ | -------------------------------------------------- |
| `npm run check`                      | Форматирование, lint, типы, тесты и сборка         |
| `npm test`                           | Unit- и интеграционные тесты (нужен `services:up`) |
| `npm run test:e2e`                   | Сценарии в браузере и проверка доступности         |
| `npm run db:migrate -- --name <имя>` | Создать миграцию после изменения `schema.prisma`   |
| `npm run format`                     | Отформатировать код                                |
| `npm run services:down`              | Остановить PostgreSQL и Mailpit, данные сохранятся |

Тесты используют отдельные базы `wta_api_test` и `wta_e2e_test` и очищают их перед запуском. Рабочую базу `wta` они не трогают.

E2E по умолчанию открываются в установленном Google Chrome. Для Edge задайте `E2E_CHANNEL=msedge`.

## Production

```sh
npm ci
npm run build
npm run db:deploy
npm start
```

API раздаёт собранный сайт сам. Обязательно:

- `NODE_ENV=production` включает Secure-cookie и TLS для почты;
- `WEB_ORIGIN` равен публичному адресу с `https://`, иначе вход и формы будут отклонены;
- `TRUST_PROXY` равен числу прокси перед API, иначе лимиты запросов посчитают всех посетителей одним;
- запущен один экземпляр API (причина в [архитектуре](docs/architecture.md#ограничения)).

Все переменные описаны в [.env.example](.env.example).
