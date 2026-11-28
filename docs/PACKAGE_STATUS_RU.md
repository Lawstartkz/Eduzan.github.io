# Статус подготовительного комплекта EduZan 2.0

Дата подготовки: 28 ноября 2026 г.

## Источники

- Portal: `EduZan-2.0-portal-structure-validated.zip` от 28.11.2026.
- Academy, docs и первоначальные scripts/workflows: `EduZan-2.0-final-preparation-2026-11-27.zip`.
- GitHub `main` на момент проверки: `0626201f0a780597d62af3a2457ee6249ab38434`.

## Portal

- 18 HTML-страниц сравнились по Git blob SHA с текущим GitHub `main`: 18/18 совпадений.
- В Portal-пакете 66 файлов; бинарные ресурсы, таблицы и вложенные архивы не включены в указанное сравнение 18 HTML. Для полного подтверждения всех 66 файлов требуется отдельное побайтовое сравнение каждого объекта.
- Локальная проверка относительных ссылок и сборки Pages выполняется при подготовке комплекта.
- `data/qa.json` помещён внутрь `portal/data/`, чтобы данные оставались частью модуля Portal.

## Academy

- Включены исходники приложения, Prisma schema, initial migration, seed, docker-compose и документация.
- `academy/package-lock.json` отсутствует. Не создавать его вручную.
- npm registry в предыдущей среде проверки был недоступен (`EAI_AGAIN`), поэтому `npm ci`, Next.js build, Prisma CLI и миграция на PostgreSQL не подтверждены.
- Сервис PostgreSQL в GitHub Actions и локально не запускался в рамках этого комплекта.

## Границы

- Комплект не загружен в GitHub.
- `main` и `develop` не изменялись.
- Pull Request не создан.
- GitHub Pages не запускался и не публиковался.
- Это кандидат структуры для дальнейшей проверки, а не production-ready release.
