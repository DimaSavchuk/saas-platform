import { ENV } from '../config/env.js';
import { escapeHtml } from '../helpers/escapeHtml.js';

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email';
const TIMEOUT_MS = 10_000;

interface InvitationEmail {
  to: string;
  organizationName: string;
  inviterName: string;
  inviteUrl: string;
  expiresAt: Date;
}

const buildInvitationHtml = ({
  organizationName,
  inviterName,
  inviteUrl,
  expiresAt,
}: InvitationEmail) => `
  <div style="font-family: -apple-system, 'Segoe UI', sans-serif; color: #1d1d1f;">
    <h2>Запрошення до «${escapeHtml(organizationName)}»</h2>
    <p>${escapeHtml(inviterName)} запрошує вас приєднатися до організації в SaaS Platform.</p>
    <p>
      <a href="${escapeHtml(inviteUrl)}" style="display: inline-block; padding: 10px 18px; border-radius: 8px; background: #3a3a3c; color: #ffffff; text-decoration: none;">Відкрити запрошення</a>
    </p>
    <p style="color: #5f5f64;">Запрошення діє до ${expiresAt.toLocaleDateString('uk-UA')}. Якщо ви його не очікували, просто проігноруйте цей лист.</p>
  </div>
`;

export const sendInvitationEmail = async (
  email: InvitationEmail
): Promise<boolean> => {
  if (!ENV.BREVO_API_KEY || !ENV.MAIL_FROM) {
    return false;
  }

  try {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        'api-key': ENV.BREVO_API_KEY,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'SaaS Platform', email: ENV.MAIL_FROM },
        to: [{ email: email.to }],
        subject: `Запрошення до «${email.organizationName}»`,
        htmlContent: buildInvitationHtml(email),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(`Invitation email failed: ${response.status}`);
    }
    return response.ok;
  } catch (error) {
    console.error('Invitation email failed:', (error as Error).message);
    return false;
  }
};
