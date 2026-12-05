import nodemailer from 'nodemailer';

let transporter;

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER
    && process.env.SMTP_PASS && process.env.MAIL_FROM);
}

function getTransporter() {
  if (!isMailConfigured()) {
    const error = new Error('O envio de e-mails não está configurado.');
    error.status = 503;
    throw error;
  }

  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: process.env.SMTP_SECURE === 'true' || port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    });
  }

  return transporter;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

export async function sendAccountEmail({ to, name, subject, actionUrl, actionLabel, expiry }) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(actionUrl);
  await getTransporter().sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text: `Olá, ${name}. ${actionLabel}: ${actionUrl} Este link expira em ${expiry}.`,
    html: `<p>Olá, ${safeName}.</p><p><a href="${safeUrl}">${actionLabel}</a></p><p>Este link expira em ${expiry}. Se você não solicitou esta ação, ignore esta mensagem.</p>`
  });
}
