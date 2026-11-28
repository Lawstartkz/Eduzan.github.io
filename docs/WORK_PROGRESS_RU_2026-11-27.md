# EduZan 2.0 — отчёт о ходе подготовки

Дата: 27 ноября 2026

## 1. Безопасность действующего сайта

- В `scripts/prepare-pages.sh` добавлено исключение `/_archive/`: архив остаётся в Git, но не публикуется через GitHub Pages.
- Academy и служебные каталоги исключаются из Pages-артефакта.
- В GitHub Pages workflow добавлен обязательный шаг `scripts/check-pages-artifact.sh`.
- Проверка локально прошла: 18 HTML-страниц в артефакте; 1 архивная HTML-страница из исходных 19 не попала в публикацию.
- Полный перечень публикуемых файлов: `docs/GITHUB_PAGES_FILE_MANIFEST_RU.md`.

## 2. Проверка структуры

- Portal остаётся в корне репозитория.
- Academy остаётся отдельным приложением в `academy/`.
- Добавлен повторяемый статический аудит миграции `scripts/audit-prisma-migration.py`.
- Подробности: `docs/STRUCTURE_AND_FILE_AUDIT_RU.md`.

## 3. Prisma migration

Статический аудит `schema.prisma` и SQL прошёл без выявленных несовпадений:

- 12 моделей / 12 таблиц;
- 4 перечисления с совпадающими значениями;
- 14 связей / 14 внешних ключей;
- 13 индексов;
- 12 первичных ключей;
- проверены scalar-поля, типы, nullability и поддерживаемые defaults.

Результат статической проверки: PASS, issues = 0. Подробный отчёт: `docs/MIGRATION_STATIC_AUDIT_RU.md`.

Добавлен отдельный ручной down SQL с документацией. Это не штатный rollback Prisma: скрипт разрушительный и предназначен только для пустой одноразовой тестовой БД. Для production нужны backup/PITR или forward-fix.

**Важно:** Prisma CLI не удалось запустить. `npm install --no-audit --no-fund` завершился тайм-аутом; npm log показывает DNS-ошибку `EAI_AGAIN` при обращении к `registry.npmjs.org`. Поэтому `next build`, `prisma validate`, `prisma generate`, `prisma migrate diff` и `prisma migrate deploy` не выполнены. Реальное применение к тестовой PostgreSQL также не выполнялось.

## 4. GitHub Pages и состояние GitHub

- В workflow Pages deploy остаётся привязанным к push в `main` и ручному запуску.
- Academy имеет отдельную директорию и исключена из Pages artifact.
- В текущей локальной подготовке `main` не изменялся; PR, merge и production deploy не выполнялись.
- Интеграционная ветка ранее не создалась из-за GitHub API 403 `Resource not accessible by integration`; повторять запись до исправления разрешений не следует.
- Перед PR необходимо сверить Portal-пакет с актуальным GitHub `main`, в частности не затереть более свежий `lawstart-legal-english.js` архивной копией.

## 5. Оставшиеся блокеры перед Pull Request

1. Получить рабочий доступ к npm registry или выполнить CI в GitHub Actions, чтобы получить настоящий `next build` и Prisma CLI результаты.
2. Успешно применить миграцию к disposable PostgreSQL и проверить таблицы, индексы, FK и поведение удаления.
3. Проверить стратегию восстановления/отката на тестовой БД; не использовать ручной down SQL в production.
4. Сверить портал с актуальным `main` и только затем готовить PR.
5. Выбрать и документально подтвердить PostgreSQL-провайдера с регионом/размещением в Казахстане.
6. До production закрыть безопасность: email verification, rate limiting, серверные проверки ролей, privacy docs, backups и monitoring.

## 6. Принцип выпуска

Рабочий `main` не изменять. Сначала завершить проверяемую подготовку и Pull Request. Слияние с `main` и production deployment — только после отдельного разрешения пользователя.
