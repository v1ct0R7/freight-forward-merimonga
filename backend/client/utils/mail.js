import nodemailer from "nodemailer";

// Sends an email through the SMTP server from .env. Without one (on your own computer)
// the message is written in the terminal, so every page can still be tried.
const sendMail = async ({ to, subject, message }) => {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM } = process.env;
  if (!SMTP_HOST) {
    if (process.env.NODE_ENV === "production") throw new Error("SMTP_HOST is missing in .env, the email was not sent");
    console.log(`\nEmail to ${to} (not sent, SMTP_HOST is empty)\n${subject}\n${message}\n`);
    return;
  }

  const port = Number(SMTP_PORT) || 587;
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    ...(SMTP_USER && { auth: { user: SMTP_USER, pass: SMTP_PASSWORD } }),
  });
  await transport.sendMail({ from: MAIL_FROM || SMTP_USER, to, subject, text: message });
};

export default sendMail;
