# EduZan 2.0 — размещение и выпуск

## 1. Два процесса размещения из одного репозитория

| Модуль | Где размещается | Что запускается |
|---|---|---|
| EduZan Portal | GitHub Pages | Только статические HTML/CSS/JS и публичные ресурсы |
| EduZan Academy | Отдельный Node.js-хостинг | Next.js server + API |
| База Academy | PostgreSQL в согласованном регионе | Пользовательские и учебные данные |

Сервер Academy и PostgreSQL не размещаются на GitHub Pages.

## 2. Portal / GitHub Pages

Workflow `.github/workflows/static.yml` запускается при push в `main` или вручную. Перед загрузкой артефакта `scripts/prepare-pages.sh` собирает только публичные файлы сайта в `dist/portal`.

В Pages не должны попадать:

- `academy/`;
- `.env` и другие секреты;
- `docs/` и внутренние инструкции;
- резервные ZIP-архивы и отчёты разработки;
- `.git/`, `node_modules/` и серверные исходники.

В настройках GitHub: Settings → Pages → Build and deployment → Source: GitHub Actions.

## 3. Academy / production

Хостинг пока не выбран. После выбора провайдера нужно определить способ доставки приложения: Docker/Compose или поддерживаемый платформой Node.js deployment. До этого не добавлять фиктивный production workflow и не хранить пароли сервера в репозитории.

Перед первым запуском:

1. Подготовить production PostgreSQL и подтвердить физический регион основной БД и резервных копий.
2. Создать отдельные production secrets: `DATABASE_URL`, `NEXTAUTH_SECRET`, SMTP credentials и URL приложения.
3. Настроить HTTPS, домен `academy.eduzan.kz`, DNS и reverse proxy/ingress.
4. Проверить миграции: `npx prisma migrate deploy`.
5. Проверить регистрацию, вход, права доступа, тесты и повторные попытки.
6. Проверить письмо после успешного теста и поведение при недоступном SMTP.
7. Настроить резервное копирование и тест восстановления.
8. Проверить логи, мониторинг и обновления безопасности.

Локальный запуск описан в `academy/README_RU.md`.

## 4. Изоляция релизов

- Изменения только в Portal → публикуется Portal.
- Изменения только в `academy/**` → после настройки production pipeline публикуется Academy.
- Изменения в `docs/**` не должны запускать production deployment.
- Сначала проверять изменения в `develop`, затем сливать в `main` через pull request.

## 5. До публичного запуска

Не считать Academy готовой к production только потому, что исходники находятся в репозитории. Нужны успешная production-сборка, проверка всех пользовательских сценариев, security review и подтверждённое восстановление резервной копии.
