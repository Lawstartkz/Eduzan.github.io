-- MANUAL, DESTRUCTIVE rollback for the initial EduZan Academy migration.
-- Use ONLY on a disposable/empty database after an explicit backup/approval.
-- Prisma Migrate does not automatically execute down migrations.
-- For production, prefer restoring a verified backup or a forward-fix migration.

DROP TABLE IF EXISTS "TestResponse" CASCADE;
DROP TABLE IF EXISTS "TestAttempt" CASCADE;
DROP TABLE IF EXISTS "TestOption" CASCADE;
DROP TABLE IF EXISTS "TestQuestion" CASCADE;
DROP TABLE IF EXISTS "CourseTest" CASCADE;
DROP TABLE IF EXISTS "LessonProgress" CASCADE;
DROP TABLE IF EXISTS "Enrollment" CASCADE;
DROP TABLE IF EXISTS "Lesson" CASCADE;
DROP TABLE IF EXISTS "Module" CASCADE;
DROP TABLE IF EXISTS "CourseTranslation" CASCADE;
DROP TABLE IF EXISTS "Course" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

DROP TYPE IF EXISTS "TestAttemptStatus";
DROP TYPE IF EXISTS "EnrollmentStatus";
DROP TYPE IF EXISTS "CourseStatus";
DROP TYPE IF EXISTS "UserRole";
