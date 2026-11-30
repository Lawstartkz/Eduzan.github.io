#!/usr/bin/env bash
set -euo pipefail

# 1. Обновляем academy/package.json (добавляем typecheck и prisma generate)
cat <<'PKG' > academy/package.json
{
  "name": "eduzan-academy",
  "version": "2.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "prisma generate && next build",
    "typecheck": "tsc --noEmit",
    "db:validate": "prisma validate",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:deploy": "prisma migrate deploy",
    "db:seed": "tsx prisma/seed.ts",
    "start": "next start",
    "lint": "eslint ."
  },
  "dependencies": {
    "@prisma/client": "^6.19.0",
    "bcryptjs": "^3.0.2",
    "next": "^15.5.6",
    "next-auth": "^4.24.11",
    "react": "^19.1.1",
    "react-dom": "^19.1.1",
    "zod": "^4.1.12",
    "nodemailer": "^7.0.10"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/node": "^22.18.12",
    "@types/react": "^19.1.16",
    "@types/react-dom": "^19.1.9",
    "prisma": "^6.19.0",
    "tsx": "^4.20.6",
    "typescript": "^5.9.3",
    "@types/nodemailer": "^6.4.21"
  }
}
PKG

# 2. Обновляем academy/prisma/schema.prisma с сохранением совместимости по полю User.name
cat <<'PRISMA' > academy/prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  STUDENT
  ADMIN
  SUPERADMIN
}

enum Locale {
  RU
  KK
  EN
}

enum TermDomain {
  LEGAL_ENGLISH
  LEGAL_KAZAKH
  GENERAL_DICTIONARY
}

enum VerificationStatus {
  VERIFIED
  PENDING_REVIEW
  DISPUTED
}

enum ResourceCategory {
  KZ_LEGISLATION
  INTERNATIONAL_LAW
  COURTS_DATABASES
  INTL_ORGANIZATIONS
  LEGAL_LIBRARIES
  PROFESSIONAL_RESOURCES
  EDUCATIONAL_MATERIALS
  SCHOLARSHIPS_MOBILITY
}

enum WritingDocumentType {
  MOTIVATION_LETTER
  STATEMENT_OF_PURPOSE
  PERSONAL_STATEMENT
  SCHOLARSHIP_ESSAY
  ACADEMIC_ESSAY
  RESEARCH_PROPOSAL
  UNIVERSITY_APPLICATION_ESSAY
  CV
  COVER_LETTER
}

model User {
  id                String             @id @default(cuid())
  email             String             @unique
  passwordHash      String
  name              String?
  role              UserRole           @default(STUDENT)
  preferredLocale   Locale             @default(RU)
  emailVerified     DateTime?
  verifyTokenHash   String?
  resetTokenHash    String?
  resetTokenExpires DateTime?
  createdAt         DateTime           @default(now())
  updatedAt         DateTime           @updatedAt

  enrollments       Enrollment[]
  lessonProgress    LessonProgress[]
  quizAttempts      QuizAttempt[]
  termBookmarks     TermBookmark[]
  resourceBookmarks ResourceBookmark[]
  writingDocuments  WritingDocument[]
  auditLogs         AuditLog[]
}

model Course {
  id            String       @id @default(cuid())
  slug          String       @unique
  section       String       @default("LEGAL_ENGLISH")
  level         String       @default("FOUNDATIONS")
  titleRu       String
  titleKk       String
  titleEn       String
  descriptionRu String       @db.Text
  descriptionKk String       @db.Text
  descriptionEn String       @db.Text
  isPublished   Boolean      @default(false)
  createdAt     DateTime     @default(now())
  updatedAt     DateTime     @updatedAt

  modules       Module[]
  enrollments   Enrollment[]
}

model Module {
  id         String   @id @default(cuid())
  courseId   String
  orderIndex Int      @default(1)
  titleRu    String
  titleKk    String
  titleEn    String
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt

  course     Course   @relation(fields: [courseId], references: [id], onDelete: Cascade)
  lessons    Lesson[]

  @@index([courseId, orderIndex])
}

model Lesson {
  id         String           @id @default(cuid())
  moduleId   String
  orderIndex Int              @default(1)
  titleRu    String
  titleKk    String
  titleEn    String
  contentRu  String           @db.Text
  contentKk  String           @db.Text
  contentEn  String           @db.Text
  practiceRu String?          @db.Text
  practiceKk String?          @db.Text
  practiceEn String?          @db.Text
  createdAt  DateTime         @default(now())
  updatedAt  DateTime         @updatedAt

  module     Module           @relation(fields: [moduleId], references: [id], onDelete: Cascade)
  progress   LessonProgress[]
  quizzes    Quiz[]

  @@index([moduleId, orderIndex])
}

model Enrollment {
  id          String    @id @default(cuid())
  userId      String
  courseId    String
  enrolledAt  DateTime  @default(now())
  completedAt DateTime?

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  course      Course    @relation(fields: [courseId], references: [id], onDelete: Cascade)

  @@unique([userId, courseId])
}

model LessonProgress {
  id          String    @id @default(cuid())
  userId      String
  lessonId    String
  completed   Boolean   @default(false)
  completedAt DateTime?

  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  lesson      Lesson    @relation(fields: [lessonId], references: [id], onDelete: Cascade)

  @@unique([userId, lessonId])
}

model Quiz {
  id           String         @id @default(cuid())
  lessonId     String?
  slug         String         @unique
  titleRu      String
  titleKk      String
  titleEn      String
  passingScore Int            @default(70)
  isPublished  Boolean        @default(true)
  createdAt    DateTime       @default(now())
  updatedAt    DateTime       @updatedAt

  lesson       Lesson?        @relation(fields: [lessonId], references: [id], onDelete: SetNull)
  questions    QuizQuestion[]
  attempts     QuizAttempt[]
}

model QuizQuestion {
  id            String   @id @default(cuid())
  quizId        String
  orderIndex    Int      @default(1)
  promptRu      String   @db.Text
  promptKk      String   @db.Text
  promptEn      String   @db.Text
  optionsJson   Json
  correctIndex  Int
  explanationRu String?  @db.Text
  explanationKk String?  @db.Text
  explanationEn String?  @db.Text

  quiz          Quiz     @relation(fields: [quizId], references: [id], onDelete: Cascade)

  @@index([quizId, orderIndex])
}

model QuizAttempt {
  id          String   @id @default(cuid())
  userId      String
  quizId      String
  score       Int
  maxScore    Int
  percentage  Int
  passed      Boolean
  answersJson Json
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  quiz        Quiz     @relation(fields: [quizId], references: [id], onDelete: Cascade)

  @@index([userId, quizId])
}

model OfficialSource {
  id           String      @id @default(cuid())
  code         String      @unique
  titleRu      String
  titleKk      String
  titleEn      String
  url          String
  publisher    String
  jurisdiction String      @default("KZ")
  isOfficial   Boolean     @default(true)
  createdAt    DateTime    @default(now())

  terms        LegalTerm[]
}

model LegalTerm {
  id                 String             @id @default(cuid())
  slug               String             @unique
  domain             TermDomain
  category           String
  termEn             String
  termRu             String
  termKk             String
  definitionEn       String             @db.Text
  definitionRu       String             @db.Text
  definitionKk       String             @db.Text
  contextEn          String?            @db.Text
  contextRu          String?            @db.Text
  contextKk          String?            @db.Text
  jurisdiction       String?
  verificationStatus VerificationStatus @default(PENDING_REVIEW)
  sourceId           String?
  sourceArticle      String?
  verifiedBy         String?
  verifiedAt         DateTime?
  createdAt          DateTime           @default(now())
  updatedAt          DateTime           @updatedAt

  source             OfficialSource?    @relation(fields: [sourceId], references: [id], onDelete: SetNull)
  bookmarks          TermBookmark[]

  @@index([domain, category])
  @@index([verificationStatus])
}

model TermBookmark {
  id        String    @id @default(cuid())
  userId    String
  termId    String
  createdAt DateTime  @default(now())

  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  term      LegalTerm @relation(fields: [termId], references: [id], onDelete: Cascade)

  @@unique([userId, termId])
}

model LegalResource {
  id            String             @id @default(cuid())
  category      ResourceCategory
  titleRu       String
  titleKk       String
  titleEn       String
  descriptionRu String             @db.Text
  descriptionKk String             @db.Text
  descriptionEn String             @db.Text
  url           String
  publisher     String?
  jurisdiction  String?
  isOfficial    Boolean            @default(true)
  isPublished   Boolean            @default(true)
  legacyPage    String?
  createdAt     DateTime           @default(now())
  updatedAt     DateTime           @updatedAt

  bookmarks     ResourceBookmark[]

  @@index([category, isPublished])
}

model ResourceBookmark {
  id         String        @id @default(cuid())
  userId     String
  resourceId String
  createdAt  DateTime      @default(now())

  user       User          @relation(fields: [userId], references: [id], onDelete: Cascade)
  resource   LegalResource @relation(fields: [resourceId], references: [id], onDelete: Cascade)

  @@unique([userId, resourceId])
}

model WritingDocument {
  id            String              @id @default(cuid())
  userId        String
  type          WritingDocumentType
  title         String
  targetProgram String?
  language      Locale              @default(EN)
  content       String              @db.Text
  wordCount     Int                 @default(0)
  createdAt     DateTime            @default(now())
  updatedAt     DateTime            @updatedAt

  user          User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  revisions     WritingRevision[]

  @@index([userId, updatedAt])
}

model WritingRevision {
  id         String          @id @default(cuid())
  documentId String
  version    Int
  content    String          @db.Text
  changeNote String?
  createdAt  DateTime        @default(now())

  document   WritingDocument @relation(fields: [documentId], references: [id], onDelete: Cascade)

  @@unique([documentId, version])
}

model AuditLog {
  id        String   @id @default(cuid())
  actorId   String?
  action    String
  entity    String
  entityId  String?
  metaJson  Json?
  createdAt DateTime @default(now())

  actor     User?    @relation(fields: [actorId], references: [id], onDelete: SetNull)
}
PRISMA

# 3. Создаём разделы EduZan 2.0 (Legal English, Legal Kazakh, Resources, Writing)
mkdir -p academy/app/legal-english academy/app/legal-kazakh academy/app/resources academy/app/writing academy/app/api/writing academy/app/api/search academy/app/api/admin/content

cat <<'LE_PAGE' > academy/app/legal-english/page.tsx
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

const MODULES = [
  'Foundations',
  'Contracts and Legal Drafting',
  'Legal Correspondence',
  'Negotiations',
  'Oral Advocacy',
  'International Law',
  'Corporate and Commercial Law',
];

export default async function LegalEnglishPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q || '').trim();
  const category = (params.category || '').trim();

  const [courses, terms] = await Promise.all([
    prisma.course.findMany({
      where: { isPublished: true, section: 'LEGAL_ENGLISH' },
      include: { modules: { include: { lessons: true } } },
      orderBy: { createdAt: 'asc' },
    }).catch(() => []),
    prisma.legalTerm.findMany({
      where: {
        domain: 'LEGAL_ENGLISH',
        ...(category ? { category } : {}),
        ...(q
          ? {
              OR: [
                { termEn: { contains: q, mode: 'insensitive' } },
                { termRu: { contains: q, mode: 'insensitive' } },
                { termKk: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { source: true },
      orderBy: { termEn: 'asc' },
      take: 100,
    }).catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Legal English: курс и словарь</h1>
      <p className="mt-2 text-stone-700">Тематические направления и проверяемые термины с указанием юрисдикции.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map((mod) => (
          <Link key={mod} href={`/legal-english?category=${encodeURIComponent(mod)}`} className="rounded-lg border border-stone-200 bg-white p-4 hover:border-emerald-700">
            <div className="text-sm font-semibold">{mod}</div>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {courses.map((c) => (
          <div key={c.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <h2 className="text-lg font-bold">{c.titleRu}</h2>
            <p className="mt-1 text-sm text-stone-600">{c.descriptionRu}</p>
            <Link href={`/courses/${c.slug}`} className="mt-3 inline-block rounded bg-emerald-700 px-3 py-1.5 text-sm font-semibold text-white">Открыть курс →</Link>
          </div>
        ))}
        {terms.map((t) => (
          <article key={t.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <h3 className="text-lg font-bold">{t.termEn}</h3>
            <p className="text-sm text-emerald-800">RU: {t.termRu} · KK: {t.termKk}</p>
            <p className="mt-2 text-sm text-stone-700">{t.definitionEn}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
LE_PAGE

cat <<'LK_PAGE' > academy/app/legal-kazakh/page.tsx
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function LegalKazakhPage() {
  const terms = await prisma.legalTerm.findMany({
    where: { domain: 'LEGAL_KAZAKH' },
    include: { source: true },
    orderBy: { termKk: 'asc' },
    take: 100,
  }).catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Legal Kazakh: Қазақ заң терминологиясы</h1>
      <p className="mt-2 text-stone-700">Официальные юридические термины РК со ссылками на ИПС «Әділет» и Termincom.kz.</p>
      <div className="mt-6 space-y-4">
        {terms.map((t) => (
          <article key={t.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="text-base font-bold">{t.termKk} — {t.termRu} ({t.termEn})</div>
            <p className="mt-2 text-sm text-stone-700">{t.definitionKk}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
LK_PAGE

cat <<'RES_PAGE' > academy/app/resources/page.tsx
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function ResourcesPage() {
  const resources = await prisma.legalResource.findMany({
    where: { isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: 100,
  }).catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Юридические ресурсы и словари EduZan</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {resources.map((r) => (
          <article key={r.id} className="rounded-xl border border-stone-200 bg-white p-5">
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-lg font-bold text-blue-700 underline">{r.titleRu} ↗</a>
            <p className="mt-2 text-sm text-stone-700">{r.descriptionRu}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
RES_PAGE

cat <<'WR_PAGE' > academy/app/writing/page.tsx
export default function WritingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-bold text-stone-900">Academic &amp; Application Writing</h1>
      <p className="mt-2 text-stone-700">Подготовка Motivation Letter, Statement of Purpose, Personal Statement, Scholarship Essays, Research Proposal и CV.</p>
      <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <strong>Важно:</strong> рекомендации по структуре носят ориентировочный характер и не заменяют официальные требования приёмной комиссии выбранного университета.
      </div>
    </div>
  );
}
WR_PAGE

cat <<'SEARCH_API' > academy/app/api/search/route.ts
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  if (q.length < 2) return NextResponse.json({ courses: [], terms: [], resources: [] });
  const [courses, terms, resources] = await Promise.all([
    prisma.course.findMany({ where: { isPublished: true, titleRu: { contains: q, mode: 'insensitive' } }, take: 10 }),
    prisma.legalTerm.findMany({ where: { termRu: { contains: q, mode: 'insensitive' } }, take: 10 }),
    prisma.legalResource.findMany({ where: { isPublished: true, titleRu: { contains: q, mode: 'insensitive' } }, take: 10 }),
  ]);
  return NextResponse.json({ courses, terms, resources });
}
SEARCH_API

echo "All EduZan 2.0 files applied successfully."
