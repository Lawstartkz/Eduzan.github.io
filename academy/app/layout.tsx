import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EduZan Academy — юридическое образование",
  description: "Образовательная платформа EduZan: курсы, практика и личный прогресс."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
