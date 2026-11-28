import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  const courses = [
    {
      slug: "legal-english-foundations",
      level: "Beginner",
      duration: "6 недель",
      translations: [
        { language: "ru", title: "Основы Legal English", summary: "Юридическая лексика, чтение и базовая коммуникация." },
        { language: "kk", title: "Legal English негіздері", summary: "Заң терминдері, оқу және бастапқы кәсіби қарым-қатынас." },
        { language: "en", title: "Legal English Foundations", summary: "Core legal vocabulary, reading and communication." }
      ],
      moduleTitle: "Введение в юридический английский",
      lessonTitle: "Что такое Legal English?"
    },
    {
      slug: "legal-kazakh-terminology",
      level: "Beginner",
      duration: "4 недели",
      translations: [
        { language: "ru", title: "Юридический казахский: терминология", summary: "Базовые юридические понятия и работа с терминами." },
        { language: "kk", title: "Заң терминологиясы", summary: "Негізгі құқықтық ұғымдар мен терминдермен жұмыс." },
        { language: "en", title: "Legal Kazakh Terminology", summary: "Foundational legal concepts and terminology." }
      ],
      moduleTitle: "Основы терминологии",
      lessonTitle: "Юридический термин и его значение"
    },
    {
      slug: "introduction-international-law",
      level: "Beginner",
      duration: "5 недель",
      translations: [
        { language: "ru", title: "Введение в международное право", summary: "Источники, субъекты и базовые институты международного права." },
        { language: "kk", title: "Халықаралық құқыққа кіріспе", summary: "Халықаралық құқықтың қайнар көздері, субъектілері мен институттары." },
        { language: "en", title: "Introduction to International Law", summary: "Sources, subjects and foundational institutions of international law." }
      ],
      moduleTitle: "Общие положения",
      lessonTitle: "Понятие и система международного права"
    }
  ];

  for (const item of courses) {
    await prisma.course.upsert({
      where: { slug: item.slug },
      update: { status: "DRAFT" },
      create: {
        slug: item.slug,
        status: "DRAFT",
        level: item.level,
        duration: item.duration,
        translations: { create: item.translations },
        modules: {
          create: {
            position: 1,
            title: item.moduleTitle,
            lessons: {
              create: {
                position: 1,
                title: item.lessonTitle,
                content: "Учебный материал является демонстрационным каркасом. Перед публикацией его необходимо заменить проверенным авторским содержанием EduZan.",
                durationMin: 15
              }
            }
          }
        }
      }
    });
    const course = await prisma.course.findUnique({ where: { slug: item.slug } });
    if (course) {
      const existingTest = await prisma.courseTest.findFirst({ where: { courseId: course.id, title: "Итоговый тест" } });
      if (!existingTest) {
        await prisma.courseTest.create({ data: { courseId: course.id, title: "Итоговый тест", passingScore: 80, isPublished: false, questions: { create: [
          { position: 1, prompt: "Какова основная цель изучения юридической терминологии?", options: { create: [{ position: 1, label: "Точно понимать и использовать правовые понятия", isCorrect: true }, { position: 2, label: "Заменить изучение законодательства", isCorrect: false }, { position: 3, label: "Избегать чтения юридических текстов", isCorrect: false }] } },
          { position: 2, prompt: "Что следует сделать при встрече с незнакомым правовым термином?", options: { create: [{ position: 1, label: "Угадать значение по звучанию", isCorrect: false }, { position: 2, label: "Проверить значение по надёжному источнику и контексту", isCorrect: true }, { position: 3, label: "Игнорировать термин", isCorrect: false }] } },
          { position: 3, prompt: "Что важно при работе с юридическим текстом?", options: { create: [{ position: 1, label: "Учитывать контекст и точность формулировок", isCorrect: true }, { position: 2, label: "Ориентироваться только на длину текста", isCorrect: false }, { position: 3, label: "Заменять термины бытовыми словами без проверки", isCorrect: false }] } }
        ] } } });
      }
    }
  }
}

main().finally(async () => prisma.$disconnect());
