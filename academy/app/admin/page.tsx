
```react
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface SourceItem {
  id: string;
  code: string;
  titleRu: string;
  url: string;
  jurisdiction: string;
}

interface CourseItem {
  id: string;
  slug: string;
  section: string;
  titleRu: string;
  isPublished: boolean;
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'courses' | 'terms' | 'sources' | 'resources'>('courses');
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Поля формы: Курс
  const [courseSlug, setCourseSlug] = useState('');
  const [courseSection, setCourseSection] = useState('LEGAL_ENGLISH');
  const [courseTitleRu, setCourseTitleRu] = useState('');
  const [courseTitleKk, setCourseTitleKk] = useState('');
  const [courseTitleEn, setCourseTitleEn] = useState('');
  const [courseDescRu, setCourseDescRu] = useState('');

  // Поля формы: Официальный источник
  const [srcCode, setSrcCode] = useState('');
  const [srcTitleRu, setSrcTitleRu] = useState('');
  const [srcUrl, setSrcUrl] = useState('');
  const [srcPublisher, setSrcPublisher] = useState('');
  const [srcJurisdiction, setSrcJurisdiction] = useState('KZ');

  // Поля формы: Термин
  const [termDomain, setTermDomain] = useState('LEGAL_KAZAKH');
  const [termCategory, setTermCategory] = useState('Общая юридическая терминология');
  const [termEn, setTermEn] = useState('');
  const [termRu, setTermRu] = useState('');
  const [termKk, setTermKk] = useState('');
  const [defEn, setDefEn] = useState('');
  const [defRu, setDefRu] = useState('');
  const [defKk, setDefKk] = useState('');
  const [termJurisdiction, setTermJurisdiction] = useState('KZ');
  const [termStatus, setTermStatus] = useState('VERIFIED');
  const [termSourceId, setTermSourceId] = useState('');
  const [termSourceArticle, setTermSourceArticle] = useState('');

  // Поля формы: Юридический ресурс
  const [resCategory, setResCategory] = useState('KZ_LEGISLATION');
  const [resTitleRu, setResTitleRu] = useState('');
  const [resUrl, setResUrl] = useState('');
  const [resPublisher, setResPublisher] = useState('');
  const [resDescRu, setResDescRu] = useState('');

  async function loadAdminData() {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/content');
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Доступ запрещён. Требуется роль ADMIN.');
      } else {
        setSources(data.sources || []);
        setCourses(data.courses || []);
      }
    } catch {
      setErrorMsg('Ошибка загрузки данных администратора.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function submitAction(payload: Record<string, unknown>) {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Ошибка выполнения операции');
      } else {
        setStatusMsg('Изменения успешно сохранены в базе данных.');
        await loadAdminData();
      }
    } catch {
      setErrorMsg('Сетевая ошибка при сохранении.');
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-stone-600">
        Проверка прав администратора и загрузка панели...
      </div>
    );
  }

  if (errorMsg && courses.length === 0 && sources.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-xl border border-red-300 bg-red-50 p-6 text-sm text-red-900">
          <h1 className="text-lg font-bold">Доступ к панели администратора ограничен</h1>
          <p className="mt-2">{errorMsg}</p>
          <Link href="/dashboard" className="mt-4 inline-block font-bold underline">
            ← Вернуться в личный кабинет
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-amber-800">
            Административная панель EduZan 2.0 (ADMIN / SUPERADMIN)
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-stone-900">
            Управление курсами, словарями, источниками и ресурсами
          </h1>
        </div>
        <Link
          href="/dashboard"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800"
        >
          ← В личный кабинет
        </Link>
      </div>

      {/* Вкладки управления */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'courses', label: `Курсы (${courses.length})` },
          { id: 'terms', label: 'Термины (Legal English / Kazakh)' },
          { id: 'sources', label: `Официальные источники (${sources.length})` },
          { id: 'resources', label: 'Юридические ресурсы' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white'
                : 'border border-stone-300 bg-white text-stone-800 hover:bg-stone-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="mb-4 rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
          ✓ {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-xs font-semibold text-red-900">
          ✕ {errorMsg}
        </div>
      )}

      {/* ВКЛАДКА 1: КУРСЫ */}
      {activeTab === 'courses' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitAction({
                action: 'CREATE_COURSE',
                slug: courseSlug,
                section: courseSection,
                titleRu: courseTitleRu,
                titleKk: courseTitleKk || courseTitleRu,
                titleEn: courseTitleEn || courseTitleRu,
                descriptionRu: courseDescRu,
                descriptionKk: courseDescRu,
                descriptionEn: courseDescRu,
                isPublished: true,
              });
            }}
            className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 text-xs"
          >
            <h2 className="text-base font-bold text-stone-900">Создать новый курс</h2>
            <div>
              <label className="block font-semibold">Slug (URL курса)</label>
              <input
                required
                value={courseSlug}
                onChange={(e) => setCourseSlug(e.target.value)}
                placeholder="legal-english-contracts-101"
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Раздел платформы</label>
              <select
                value={courseSection}
                onChange={(e) => setCourseSection(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              >
                <option value="LEGAL_ENGLISH">LEGAL_ENGLISH</option>
                <option value="LEGAL_KAZAKH">LEGAL_KAZAKH</option>
                <option value="ACADEMIC_WRITING">ACADEMIC_WRITING</option>
                <option value="KZ_LAW">KZ_LAW</option>
                <option value="INTL_LAW">INTL_LAW</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold">Название (RU)</label>
              <input
                required
                value={courseTitleRu}
                onChange={(e) => setCourseTitleRu(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="block font-semibold">Название (KK)</label>
                <input
                  value={courseTitleKk}
                  onChange={(e) => setCourseTitleKk(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold">Название (EN)</label>
                <input
                  value={courseTitleEn}
                  onChange={(e) => setCourseTitleEn(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold">Описание курса</label>
              <textarea
                required
                rows={3}
                value={courseDescRu}
                onChange={(e) => setCourseDescRu(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#55705A] px-4 py-2.5 font-bold text-white hover:bg-[#445b48]"
            >
              Создать и опубликовать курс
            </button>
          </form>

          <div className="rounded-xl border border-stone-200 bg-white p-5 text-xs">
            <h2 className="text-base font-bold text-stone-900">Существующие курсы</h2>
            <ul className="mt-3 divide-y divide-stone-100">
              {courses.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="font-bold text-stone-900">{c.titleRu}</div>
                    <div className="font-mono text-stone-500">
                      /{c.slug} · {c.section}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      submitAction({
                        action: 'TOGGLE_COURSE_PUBLISH',
                        courseId: c.id,
                        isPublished: !c.isPublished,
                      })
                    }
                    className={`rounded px-2.5 py-1 font-mono font-bold ${
                      c.isPublished
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-stone-200 text-stone-700'
                    }`}
                  >
                    {c.isPublished ? 'ОПУБЛИКОВАН' : 'АРХИВ'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ВКЛАДКА 2: ТЕРМИНЫ */}
      {activeTab === 'terms' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAction({
              action: 'CREATE_TERM',
              domain: termDomain,
              category: termCategory,
              termEn,
              termRu,
              termKk,
              definitionEn: defEn || defRu,
              definitionRu: defRu,
              definitionKk: defKk || defRu,
              jurisdiction: termJurisdiction,
              verificationStatus: termStatus,
              sourceId: termSourceId || null,
              sourceArticle: termSourceArticle || null,
            });
          }}
          className="max-w-3xl space-y-3 rounded-xl border border-stone-200 bg-white p-5 text-xs"
        >
          <h2 className="text-base font-bold text-stone-900">
            Добавить терминологическую карточку (с проверкой источника)
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-semibold">Словарь</label>
              <select
                value={termDomain}
                onChange={(e) => setTermDomain(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              >
                <option value="LEGAL_KAZAKH">LEGAL_KAZAKH</option>
                <option value="LEGAL_ENGLISH">LEGAL_ENGLISH</option>
                <option value="GENERAL_DICTIONARY">GENERAL_DICTIONARY</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold">Юрисдикция</label>
              <input
                value={termJurisdiction}
                onChange={(e) => setTermJurisdiction(e.target.value)}
                placeholder="KZ / UK / US / INTL"
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Статус проверки</label>
              <select
                value={termStatus}
                onChange={(e) => setTermStatus(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              >
                <option value="VERIFIED">VERIFIED (Подтверждено)</option>
                <option value="PENDING_REVIEW">PENDING_REVIEW (На проверке)</option>
                <option value="DISPUTED">DISPUTED (Требует уточнения)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block font-semibold">Термин (Қазақша) *</label>
              <input
                required
                value={termKk}
                onChange={(e) => setTermKk(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Термин (Русский) *</label>
              <input
                required
                value={termRu}
                onChange={(e) => setTermRu(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Термин (English) *</label>
              <input
                required
                value={termEn}
                onChange={(e) => setTermEn(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold">Категория / отрасль права</label>
            <input
              required
              value={termCategory}
              onChange={(e) => setTermCategory(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-semibold">Определение (KK)</label>
            <textarea
              rows={2}
              value={defKk}
              onChange={(e) => setDefKk(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold">Определение (RU) *</label>
            <textarea
              required
              rows={2}
              value={defRu}
              onChange={(e) => setDefRu(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold">Definition (EN)</label>
            <textarea
              rows={2}
              value={defEn}
              onChange={(e) => setDefEn(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block font-semibold">Официальный источник (обязателен для VERIFIED)</label>
              <select
                value={termSourceId}
                onChange={(e) => setTermSourceId(e.target.value)}
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              >
                <option value="">-- Выберите проверенный источник --</option>
                {sources.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.jurisdiction}] {s.titleRu}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold">Статья НПА / раздел источника</label>
              <input
                value={termSourceArticle}
                onChange={(e) => setTermSourceArticle(e.target.value)}
                placeholder="Напр.: ГК РК, ст. 378"
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#55705A] px-4 py-2.5 font-bold text-white hover:bg-[#445b48]"
          >
            Сохранить терминологическую карточку
          </button>
        </form>
      )}

      {/* ВКЛАДКА 3: ОФИЦИАЛЬНЫЕ ИСТОЧНИКИ */}
      {activeTab === 'sources' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitAction({
                action: 'CREATE_SOURCE',
                code: srcCode,
                titleRu: srcTitleRu,
                titleKk: srcTitleRu,
                titleEn: srcTitleRu,
                url: srcUrl,
                publisher: srcPublisher,
                jurisdiction: srcJurisdiction,
              });
            }}
            className="space-y-3 rounded-xl border border-stone-200 bg-white p-5 text-xs"
          >
            <h2 className="text-base font-bold text-stone-900">Добавить официальный источник</h2>
            <div>
              <label className="block font-semibold">Уникальный код (латиницей)</label>
              <input
                required
                value={srcCode}
                onChange={(e) => setSrcCode(e.target.value.toUpperCase())}
                placeholder="CIVIL_CODE_RK"
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Название источника</label>
              <input
                required
                value={srcTitleRu}
                onChange={(e) => setSrcTitleRu(e.target.value)}
                placeholder="Гражданский кодекс Республики Казахстан (ИПС «Әділет»)"
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-semibold">Прямой URL (https://...)</label>
              <input
                required
                type="url"
                value={srcUrl}
                onChange={(e) => setSrcUrl(e.target.value)}
                placeholder="https://adilet.zan.kz/rus/docs/K940001000_"
                className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
              />
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <label className="block font-semibold">Издатель / госорган</label>
                <input
                  required
                  value={srcPublisher}
                  onChange={(e) => setSrcPublisher(e.target.value)}
                  placeholder="МЮ РК / Парламент РК"
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-semibold">Юрисдикция</label>
                <input
                  required
                  value={srcJurisdiction}
                  onChange={(e) => setSrcJurisdiction(e.target.value)}
                  className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
                />
              </div>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#55705A] px-4 py-2.5 font-bold text-white"
            >
              Добавить источник
            </button>
          </form>

          <div className="rounded-xl border border-stone-200 bg-white p-5 text-xs">
            <h2 className="text-base font-bold text-stone-900">Реестр проверенных источников</h2>
            <ul className="mt-3 divide-y divide-stone-100">
              {sources.map((s) => (
                <li key={s.id} className="py-2.5">
                  <div className="font-bold text-stone-900">
                    [{s.jurisdiction}] {s.titleRu}
                  </div>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-700 underline"
                  >
                    {s.url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* ВКЛАДКА 4: ЮРИДИЧЕСКИЕ РЕСУРСЫ */}
      {activeTab === 'resources' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitAction({
              action: 'CREATE_RESOURCE',
              category: resCategory,
              titleRu: resTitleRu,
              titleKk: resTitleRu,
              titleEn: resTitleRu,
              url: resUrl,
              publisher: resPublisher,
              descriptionRu: resDescRu,
              descriptionKk: resDescRu,
              descriptionEn: resDescRu,
            });
          }}
          className="max-w-2xl space-y-3 rounded-xl border border-stone-200 bg-white p-5 text-xs"
        >
          <h2 className="text-base font-bold text-stone-900">
            Добавить ресурс в единый каталог EduZan
          </h2>
          <div>
            <label className="block font-semibold">Категория</label>
            <select
              value={resCategory}
              onChange={(e) => setResCategory(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            >
              <option value="KZ_LEGISLATION">Законодательство Казахстана</option>
              <option value="INTERNATIONAL_LAW">Международное право</option>
              <option value="COURTS_DATABASES">Судебные и правовые базы</option>
              <option value="INTL_ORGANIZATIONS">Международные организации</option>
              <option value="LEGAL_LIBRARIES">Юридические библиотеки</option>
              <option value="PROFESSIONAL_RESOURCES">Профессиональные ресурсы</option>
              <option value="EDUCATIONAL_MATERIALS">Образовательные материалы</option>
              <option value="SCHOLARSHIPS_MOBILITY">Стипендии и мобильность</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold">Название ресурса</label>
            <input
              required
              value={resTitleRu}
              onChange={(e) => setResTitleRu(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold">Ссылка (https://...)</label>
            <input
              required
              type="url"
              value={resUrl}
              onChange={(e) => setResUrl(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold">Организация / издатель</label>
            <input
              value={resPublisher}
              onChange={(e) => setResPublisher(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-semibold">Описание</label>
            <textarea
              required
              rows={3}
              value={resDescRu}
              onChange={(e) => setResDescRu(e.target.value)}
              className="mt-1 w-full rounded border border-stone-300 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-[#55705A] px-4 py-2.5 font-bold text-white"
          >
            Опубликовать ресурс
          </button>
        </form>
      )}
    </div>
  );
}
```
