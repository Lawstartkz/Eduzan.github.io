import nodemailer from "nodemailer";

type PassedTestEmail = { to: string; name?: string | null; course: string; test: string; score: number };

export async function sendPassedTestEmail(input: PassedTestEmail) {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASSWORD || !SMTP_FROM) {
    console.warn("SMTP не настроен: уведомление о результате теста не отправлено.");
    return { sent: false as const, reason: "smtp_not_configured" };
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD }
  });
  const greeting = input.name ? `Здравствуйте, ${input.name}!` : "Здравствуйте!";
  const subject = `EduZan Academy: тест успешно пройден — ${input.course}`;
  const text = `${greeting}\n\nПоздравляем! Вы успешно прошли тест по курсу ${input.course} на платформе EduZan Academy.\n\nВаш результат:\n- Курс: ${input.course}\n- Тест: ${input.test}\n- Результат: ${input.score}%\n- Статус: Тест успешно пройден\n\nВы можете продолжить обучение и перейти к следующему уроку.\n\nСпасибо, что учитесь вместе с EduZan Academy!\n\nС уважением,\nКоманда EduZan Academy\n\nЭто информационное уведомление о результате тестирования. Оно не является сертификатом, дипломом или подтверждением профессиональной квалификации.`;
  await transporter.sendMail({ from: SMTP_FROM, to: input.to, subject, text, html: `<!doctype html><html lang="ru"><body style="font-family:Arial,sans-serif;color:#14233b;line-height:1.6"><p>${escapeHtml(greeting)}</p><p>Поздравляем! Вы успешно прошли тест по курсу <strong>${escapeHtml(input.course)}</strong> на платформе EduZan Academy.</p><h3>Ваш результат</h3><ul><li>Курс: ${escapeHtml(input.course)}</li><li>Тест: ${escapeHtml(input.test)}</li><li>Результат: <strong>${input.score}%</strong></li><li>Статус: Тест успешно пройден</li></ul><p>Вы можете продолжить обучение и перейти к следующему уроку.</p><p>Спасибо, что учитесь вместе с EduZan Academy!</p><p>С уважением,<br>Команда EduZan Academy</p><hr><small>Это информационное уведомление о результате тестирования. Оно не является сертификатом, дипломом или подтверждением профессиональной квалификации.</small></body></html>` });
  return { sent: true as const };
}

function escapeHtml(value: string) { return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]!)); }
