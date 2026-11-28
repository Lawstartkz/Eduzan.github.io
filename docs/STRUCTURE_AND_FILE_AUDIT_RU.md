# Отчёт проверки структуры EduZan 2.0

Дата: 27.11.2026

## Границы проверки

Проверен локальный подготовительный пакет `EduZan-2.0`. Это не подтверждение синхронизации пакета с актуальным `main` GitHub: перед PR потребуется повторно сравнить портал с актуальной веткой, включая `lawstart-legal-english.js`.

## Структура

- Корень: статический Portal EduZan.
- `academy/`: отдельное приложение Next.js/TypeScript/Prisma.
- `academy/prisma/`: Prisma schema, кандидат начальной миграции и отдельный ручной down SQL для тестовой БД.
- `docs/`: архитектура, инструкции и отчёты.
- `scripts/`: подготовка Pages-артефакта, проверка его границ и статический аудит Prisma migration.
- `_archive/`: исторические файлы, сохраняются в репозитории, не публикуются.

## Проверки, которые прошли

- `bash -n scripts/prepare-pages.sh scripts/check-pages-artifact.sh` — PASS.
- `scripts/prepare-pages.sh` — PASS.
- `scripts/check-pages-artifact.sh` — PASS.
- Добавлен отдельный `.github/workflows/academy-ci.yml` для PR: установка зависимостей, `prisma validate`, статический аудит и `next build`. Сам workflow пока не запускался в GitHub, поскольку PR/ветка ещё не созданы.
- Артефакт Pages содержит 18 HTML-файлов; исходник содержит 19 HTML-файлов, из них 1 находится в `_archive/` и не попадает в публикацию.
- В артефакте отсутствуют `_archive/`, `academy/`, `.github/`, `docs/`, `scripts/`, `node_modules/`, `.env*`, SQL и Markdown.
- Статический структурный аудит Prisma schema и SQL: 12 моделей ↔ 12 таблиц; 4 перечисления совпадают по значениям; 14 связей ↔ 14 внешних ключей; 13 индексов ↔ 13 объявлений индексов; 12 первичных ключей; проверены имена/наборы столбцов, скалярные типы, nullability и поддерживаемые SQL-defaults — несовпадений не выявлено.

## Проверки, которые НЕ прошли / не выполнены

- `npm install --no-audit --no-fund` не завершился: npm registry недоступен из среды проверки (`EAI_AGAIN` при запросе `registry.npmjs.org`).
- `next build` локально не запускался: зависимости Next.js не установлены. Добавленный Academy CI должен выполнить его на GitHub Actions после создания PR, но фактического результата пока нет.
- `prisma validate`, `prisma generate`, `prisma migrate diff` и `prisma migrate deploy` не запускались: Prisma CLI не установлен вследствие недоступности npm registry.
- SQL не применялся к тестовой PostgreSQL; совместимость с реальным сервером и runtime-миграция не подтверждены.
- Down SQL — ручной разрушительный сценарий для пустой тестовой БД, не автоматический rollback Prisma и не доказательство безопасного отката рабочей базы.

## Решение

Пакет ещё не готов к Pull Request как полностью проверенный. Блокеры: доступность npm registry/CI для Next.js build и Prisma CLI checks; зафиксировать `package-lock.json` после успешной установки зависимостей; применение миграции на disposable PostgreSQL; актуальное сравнение Portal с `main`; подтверждение провайдера PostgreSQL и региона в Казахстане. `main` не изменялся, PR и интеграционная ветка не создавались, production не развёртывался.
