import Link from "next/link";
import { prisma } from "@/lib/prisma";
export default async function Courses() {
  const courses = await prisma.course.findMany({ where:{status:"PUBLISHED"}, include:{translations:{where:{language:"ru"}},_count:{select:{modules:true}}} });
  return <main className="shell dashboard"><Link href="/">← EduZan Academy</Link><h1 style={{fontFamily:"Literata",fontSize:38}}>Каталог курсов</h1><p className="sub">Выберите направление и начните обучение.</p><div className="grid">{courses.map(c=><article className="course" key={c.id}><span className="pill">{c.level}</span><h3>{c.translations[0]?.title ?? c.slug}</h3><p>{c.translations[0]?.summary}</p><div className="meta">{c.duration ?? "В своём темпе"}</div><Link className="btn" href={`/courses/${c.slug}`}>Открыть курс</Link></article>)}</div></main>;
}
