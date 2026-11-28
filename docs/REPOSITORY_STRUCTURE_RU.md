# Структура репозитория EduZan 2.0

```text
/
├── portal/                 # Статический портал и его runtime-данные
│   ├── index.html
│   ├── kz/
│   ├── data/
│   ├── robots.txt
│   └── ... CSS, JS, images, HTML, sitemap
├── academy/                # Независимое Next.js / Prisma приложение
│   ├── app/
│   ├── prisma/
│   ├── lib/
│   └── package.json
├── scripts/                # Pages build и проверки
├── docs/                   # Документация
├── _archive/               # Исторические материалы
└── .github/workflows/      # CI и Pages
```

Portal и Academy имеют отдельные исходники, зависимости, тесты и жизненные циклы. Pages получает только `portal/`. Academy размещается отдельно и не должна попадать в статический Pages artifact.
