EduZan 2.0 — Отчёт о переработке, документация и инструкция запуска
​1. Обзор архитектуры EduZan 2.0
​Платформа EduZan 2.0 объединяет ранее разделённые статический информационный навигатор (Portal) и динамическую систему обучения (Academy) в единый многоязычный сайт (RU / KK / EN) на одном домене с общей навигацией, единой регистрацией и общим личным кабинетом.
​Реализованные разделы (A–G)
​Раздел A. Образование в Казахстане (/kazakhstan, /catalog, /kz/kazakhstan, /kz/catalog): интегрирован через next.config.ts (rewrites) из academy/public/portal/ без потери существующих URL, каталога вузов, кодов программ (M078 и др.) и SEO-разметки.
​Раздел B. Международное образование (/international, /law-in-europe, /scholarships): объединяет зарубежные университеты, программы LL.M., стипендии (Болашак, Chevening, Fulbright, DAAD, Erasmus Mundus, Stipendium Hungaricum) и академическую мобильность.
​Раздел C. Legal English (/legal-english): интерактивная страница курса по направлениям (Foundations, Contracts and Legal Drafting, Legal Correspondence, Negotiations, Oral Advocacy, International Law, Corporate and Commercial Law) и проверяемый словарь с привязкой к юрисдикции и первоисточнику.
​Раздел D. Legal Kazakh (/legal-kazakh): Қазақ заң терминологиясы с русско-казахско-английскими соответствиями, правовыми примерами, статусом проверки (VERIFIED, PENDING_REVIEW, DISPUTED) и прямыми ссылками на НПА РК (ИПС «Әділет», Termincom.kz).
​Разделы E и F. Юридические ресурсы и словари (/resources, /api/search): единый каталог правовых баз, законодательства РК, международного права и библиотек с фильтрацией по категориям и глобальным поиском.
​Раздел G. Academic & Application Writing (/writing, /api/writing): студия подготовки Motivation Letter, Statement of Purpose, Personal Statement, Scholarship Essays, Research Proposal, Academic Essays, CV и Cover Letter с сохранением черновиков и историей редакций (v1, v2, ...).
​Единый личный кабинет (/dashboard): профиль, выбранный язык, прогресс по курсам и урокам, результаты тестов и история попыток с повторным прохождением, избранные термины/ресурсы и сохранённые эссе.
​Административная панель (/admin, /api/admin/content): управление курсами, официальными источниками, терминологическими карточками и юридическими ресурсами без правки исходного кода.
​Ролевая модель (schema.prisma): оставлены роли STUDENT, ADMIN и защищённая системная роль SUPERADMIN. Устаревшие для v1 роли TEACHER и EDITOR безопасно переведены в STUDENT в миграции 20261129100000_eduzan_2_unified.
​2. Пошаговая инструкция установки и запуска
​Все команды выполняются в отдельной рабочей ветке (не затрагивая main и develop).
​Шаг 1. Подготовка файлов Portal
​Перейдите в корень репозитория Eduzan.github.io-main/ и запустите скрипт синхронизации (он автоматически создаст резервную копию в _backup_pre_v2_* и перенесёт актуальные страницы Portal в academy/public/portal/):
