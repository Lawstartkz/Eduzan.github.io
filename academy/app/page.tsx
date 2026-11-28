import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const courses = await prisma.course.findMany({
    where: { status: "PUBLISHED" },
    include: { translations: { where: { language: "ru" } }, _count: { select: { modules: true } } },
    orderBy: { createdAt: "asc" }
  });
  return <>
    <header className="topbar"><div className="shell topinner">
      <Link className="brand" href="/">Edu<i>Zan</i></Link>
      <nav className="nav"><Link href="/courses">Курсы</Link><a href="https://lawstartkz.github.io/Eduzan.github.io/">Навигатор</a><a href="https://lawstartkz.github.io/Eduzan.github.io/kz/">Қазақша</a></nav>
      <div className="actions"><Link className="btn secondary" href="/login">Войти</Link><Link className="btn" href="/register">Начать обучение</Link></div>
    </div></header>
    <main className="shell">
      <section className="hero"><div><div className="eyebrow">EDUZAN ACADEMY</div><h1>Правовое образование — с понятным маршрутом</h1><p className="lead">Изучайте юридический английский и казахский, основы международного права и профессиональные навыки. Отслеживайте прогресс и возвращайтесь к обучению в удобное время.</p><div className="actions"><Link className="btn" href="/courses">Выбрать курс</Link><Link className="btn secondary" href="https://lawstartkz.github.io/Eduzan.github.io/">Открыть навигатор</Link></div></div>
      <aside className="hero-card"><div className="eyebrow">ОБУЧЕНИЕ В ОДНОМ МЕСТЕ</div><div className="big">3 языка</div><p className="sub">Қазақша · Русский · English</p><hr style={{border:0,borderTop:"1px solid #e4e9f0",margin:"20px 0"}}/><strong>Ваш учебный маршрут</strong><p className="sub">Курсы, уроки, практические задания и личный прогресс — в едином кабинете.</p></aside></section>
      <section className="section"><h2>Начните с направления</h2><p className="sub">Пилотная подборка курсов EduZan Academy.</p><div className="grid">{courses.map(c=><article className="course" key={c.id}><span className="pill">{c.level}</span><h3>{c.translations[0]?.title ?? c.slug}</h3><p>{c.translations[0]?.summary ?? ""}</p><div className="meta">{c.duration ?? "В своём темпе"} · {c._count.modules} модуль(я)</div><Link className="btn secondary" href={`/courses/${c.slug}`}>Подробнее</Link></article>)}</div></section>
    </main>
    <footer className="footer"><div className="shell">EduZan Academy — образовательное направление проекта EduZan. Сертификаты платформы подтверждают прохождение авторских курсов и не являются государственными дипломами.</div></footer>
  </>;
}
