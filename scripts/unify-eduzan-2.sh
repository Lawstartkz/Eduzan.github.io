#!/usr/bin/env bash
set -euo pipefail
​EduZan 2.0 — Скрипт безопасного объединения Portal и Academy
​Не удаляет исходные файлы без резервной копии и не затрагивает git-ветки main/develop.
​ROOT_DIR="(cd "(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKUP_DIR="ROOT_DIR/_backup_pre_v2_(date +%Y%m%d_%H%M%S)"
TARGET_PORTAL="$ROOT_DIR/academy/public/portal"
​echo "[1/4] Создание резервной копии в: $BACKUP_DIR"
mkdir -p "$BACKUP_DIR"
cp -R "$ROOT_DIR/academy/prisma" "$BACKUP_DIR/prisma_backup"
[ -d "$ROOT_DIR/portal" ] && cp -R "$ROOT_DIR/portal" "$BACKUP_DIR/portal_backup"
​echo "[2/4] Подготовка директории единого домена: $TARGET_PORTAL"
mkdir -p "$TARGET_PORTAL/kz" "$TARGET_PORTAL/data"
​Копируем актуальные страницы из корня репозитория (они новее устаревших копий в portal/)
​HTML_FILES=(
"index.html"
"kazakhstan.html"
"catalog.html"
"international.html"
"languages.html"
"legal-english.html"
"english-resources.html"
"law-in-europe.html"
"scholarships.html"
)
​for f in "${HTML_FILES[@]}"; do
if [ -f "$ROOT_DIR/$f" ]; then
cp "$ROOT_DIR/$f" "$TARGET_PORTAL/$f"
elif [ -f "$ROOT_DIR/portal/$f" ]; then
cp "$ROOT_DIR/portal/$f" "$TARGET_PORTAL/$f"
fi
done
​Копируем скрипты, стили, изображения и данные (исключая архивы *.zip)
​find "$ROOT_DIR" -maxdepth 1 ( -name ".js" -o -name ".css" -o -name ".svg" -o -name ".jpg" -o -name "*.png" -o -name "robots.txt" -o -name "sitemap.xml" ) -exec cp {} "$TARGET_PORTAL/" ;
[ -f "$ROOT_DIR/data/qa.json" ] && cp "$ROOT_DIR/data/qa.json" "$TARGET_PORTAL/data/qa.json"
​echo "[3/4] Синхронизация казахскоязычного раздела (kz/)"
if [ -d "$ROOT_DIR/kz" ]; then
find "$ROOT_DIR/kz" -maxdepth 1 -type f ! -name "*.zip" -exec cp {} "$TARGET_PORTAL/kz/" ;
fi
​echo "[4/4] Проверка отсутствия архивов .zip в публичной директории"
find "$TARGET_PORTAL" -name ".zip" -delete
​echo "Готово! Статические разделы Portal объединены в $TARGET_PORTAL."
echo "Следующий шаг: cd academy && npm ci && npx prisma generate && npm run verify:all"
