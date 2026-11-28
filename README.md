# EduZan 2.0

Единый репозиторий с двумя независимыми приложениями.

- `portal/` — статический публичный портал; публикуется через GitHub Pages.
- `academy/` — отдельное приложение LMS на Next.js, Prisma и PostgreSQL; не публикуется через Pages.
- `scripts/` — сборка Pages и проверки.
- `docs/` — архитектура, инструкции и технические отчёты.
- `_archive/` — исторические материалы, не включаемые в Pages.
- `.github/workflows/` — независимые процессы проверки и публикации.

## Состояние комплекта

Это подготовительный кандидат структуры, а не готовый production-релиз. Portal взят из отдельно проверенного пакета и сохраняет исходные страницы и ресурсы. Academy содержит исходный код из подготовительного пакета, но `academy/package-lock.json` отсутствует: его нельзя создавать вручную; он должен быть получен npm из `package.json` в среде с доступом к npm registry. До этого `npm ci`, полноценная сборка и Prisma CLI-проверки не подтверждены.

PostgreSQL не развёрнут. Production-регион базы, резервное копирование, privacy/security review и реальное развёртывание Academy ещё требуют подтверждения.

## Проверка Portal

```bash
bash scripts/prepare-pages.sh
bash scripts/check-pages-artifact.sh
python3 scripts/check_portal.py
```

Pages workflow собирает только содержимое `portal/` в `dist/portal`. Academy, docs, scripts, workflows и `_archive/` не попадают в публичный артефакт.

## Безопасность

Не коммитить `.env`, реальные пароли, SMTP-ключи, production DATABASE_URL, персональные данные или дампы БД. Использовать GitHub Actions Secrets и секреты хостинга.
