import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email().max(254),
  password: z.string().min(10).max(128),
  preferredLang: z.enum(["ru", "kk", "en"]).default("ru")
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Проверьте имя, email и пароль (не менее 10 символов)." }, { status: 400 });
  const { name, email, password, preferredLang } = parsed.data;
  const normalizedEmail = email.toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (exists) return NextResponse.json({ error: "Аккаунт с таким email уже существует." }, { status: 409 });
  const passwordHash = await hash(password, 12);
  await prisma.user.create({ data: { name, email: normalizedEmail, passwordHash, preferredLang } });
  return NextResponse.json({ ok: true }, { status: 201 });
}
