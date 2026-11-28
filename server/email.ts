import nodemailer from 'nodemailer';
import { repo } from './repository.js';

export interface OutgoingEmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface OutgoingEmailParams {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  attachments?: OutgoingEmailAttachment[];
}

export const DEFAULT_OWNER_EMAIL = 'xinyonghu202407@gmail.com';

function resolveSmtpConfig() {
  const smtpUser = process.env.SMTP_USER?.trim() || '';
  const smtpPass = process.env.SMTP_PASS?.trim() || '';
  let smtpHost = process.env.SMTP_HOST?.trim() || '';
  if (!smtpHost && smtpUser.toLowerCase().endsWith('@gmail.com')) {
    smtpHost = 'smtp.gmail.com';
  }
  const smtpPort = Number(process.env.SMTP_PORT || '587');
  const smtpFrom = process.env.SMTP_FROM?.trim() || smtpUser || DEFAULT_OWNER_EMAIL;
  return { smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom };
}

export function isSmtpConfigured(): boolean {
  const { smtpHost, smtpUser, smtpPass } = resolveSmtpConfig();
  return Boolean(smtpHost && smtpUser && smtpPass);
}

export async function dispatchEmailNotification(params: OutgoingEmailParams): Promise<{
  sent: boolean;
  deliveryMode: 'smtp' | 'logged_only';
  status: string;
}> {
  const recipient =
    params.to.trim() || process.env.OWNER_EMAIL?.trim() || DEFAULT_OWNER_EMAIL;
  const { smtpHost, smtpPort, smtpUser, smtpPass, smtpFrom } = resolveSmtpConfig();

  let sent = false;
  let deliveryMode: 'smtp' | 'logged_only' = 'logged_only';
  let status = 'Logged in Admin Outbox (add SMTP_PASS Gmail App Password to deliver directly to Gmail)';

  if (smtpHost && smtpUser && smtpPass && recipient && !recipient.endsWith('.local')) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 587,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: smtpFrom,
        to: recipient,
        replyTo: params.replyTo?.trim() || undefined,
        subject: params.subject,
        text: params.text,
        html: params.html || undefined,
        attachments: params.attachments?.length ? params.attachments : undefined,
      });
      sent = true;
      deliveryMode = 'smtp';
      status = `Sent via SMTP to ${recipient}`;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'SMTP error';
      status = `SMTP error (${message}) — saved in Admin Outbox`;
    }
  }

  try {
    await repo.insertEmailLog({
      recipient,
      subject: params.subject,
      bodyPreview: params.text.slice(0, 600),
      deliveryMode,
      status,
    });
  } catch {
    // Non-fatal: never break quote submission because of email log failure
  }

  return { sent, deliveryMode, status };
}
