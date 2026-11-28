# Генерация package-lock.json для EduZan Academy

## Назначение

`academy-lockfile-bootstrap.yml` — единственный workflow, который запускается на push в `test/academy-lockfile` для первоначальной генерации lock-файла и полного воспроизводимого CI. Он не запускает второй workflow через `GITHUB_TOKEN` и не зависит от такого повторного запуска.

## Последовательность

1. Checkout строго `test/academy-lockfile`.
2. Установка Node.js 22.
3. Проверка доступности npm registry командой `npm ping`.
4. Генерация `academy/package-lock.json` из `academy/package.json` через `npm install --package-lock-only`.
5. Проверка наличия непустого lock-файла.
6. Установка зависимостей строго по lock-файлу через `npm ci`.
7. Запуск PostgreSQL 16 как service container.
8. Проверка доступности PostgreSQL.
9. `prisma validate` и статический аудит соответствия Prisma schema и SQL migration.
10. Применение миграций к чистой БД, проверка статуса, повторное применение для проверки идемпотентности.
11. Сравнение фактической схемы PostgreSQL с Prisma data model.
12. `next build`.
13. Только после успешного завершения всех проверок — commit `academy/package-lock.json` в `test/academy-lockfile`.

## Обычный Academy CI

`academy-ci.yml` предназначен для Pull Request и ручного запуска. Он повторяет установку из lock-файла, проверки Prisma/PostgreSQL и Next.js build. На push тестовой ветки его не запускаем: весь bootstrap и полный набор проверок уже выполняет один workflow.

Если Pull Request создан до появления `academy/package-lock.json`, обычный CI завершится явной ошибкой на предварительном шаге с указанием сначала запустить bootstrap workflow. Это исключает ложный статус успешной проверки.

## Ограничения

- Lock-файл нельзя создавать вручную или подменять синтетическим содержимым.
- Workflow использует только тестовую БД и CI-секреты-заглушки; production credentials не используются.
- Запись разрешена только в `test/academy-lockfile`.
- `main`, `develop` и GitHub Pages этот процесс не изменяет.
- Успешный CI подтверждает воспроизводимость сборки и миграций в тестовой среде, но не заменяет security review и production deployment review.
