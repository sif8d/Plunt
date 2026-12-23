import { Resend } from "resend";
import { env } from "../config/env.ts";

const resend = new Resend(env.resendApiKey);

export type SendCodeResult = {
  devCode?: string;
  messageId?: string;
};

type CodePurpose = {
  subject: string;
  title: string;
  intro: string;
};

const EMAIL_PURPOSES = {
  verification: {
    subject: "Verify your Plunt email",
    title: "Verify your email address",
    intro: "Enter this code to finish creating your Plunt account.",
  },
  passwordReset: {
    subject: "Reset your Plunt password",
    title: "Reset your password",
    intro:
      "Enter this code to choose a new password for your Plunt account.",
  },
  emailChange: {
    subject: "Confirm your Plunt email change",
    title: "Confirm your email change",
    intro:
      "Enter this code to continue changing the email address on your Plunt account.",
  },
} satisfies Record<string, CodePurpose>;

const buildEmailHtml = (code: string, purpose: CodePurpose) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${purpose.subject}</title>
  </head>
  <body style="margin:0;padding:32px 16px;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e4e4e7;">
      <tr>
        <td style="padding:28px 32px 4px;font-size:20px;font-weight:700;letter-spacing:-0.02em;">Plunt</td>
      </tr>
      <tr>
        <td style="padding:12px 32px 0;">
          <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;font-weight:700;">${purpose.title}</h1>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#52525b;">${purpose.intro}</p>
          <div style="margin:0 0 24px;padding:16px;border-radius:12px;background-color:#f4f4f5;text-align:center;">
            <span style="display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#18181b;">${code}</span>
          </div>
          <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:#52525b;">This code expires in 10 minutes.</p>
          <p style="margin:0 0 28px;font-size:13px;line-height:1.6;color:#71717a;">If you didn't request this email, you can safely ignore it.</p>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 32px;background-color:#fafafa;border-top:1px solid #f4f4f5;font-size:12px;line-height:1.5;color:#71717a;">
          This is an automated message from Plunt. Please do not reply.
        </td>
      </tr>
    </table>
  </body>
</html>`;

const buildEmailText = (code: string, purpose: CodePurpose) => `Plunt

${purpose.title}

${purpose.intro}

Code: ${code}

This code expires in 10 minutes.
If you didn't request this email, you can safely ignore it.

This is an automated message from Plunt. Please do not reply.`;

const logDevCode = (to: string, code: string, subject: string) => {
  console.log("\n[mailer:dev] Verification email was not delivered.");
  console.log(`[mailer:dev] To: ${to}`);
  console.log(`[mailer:dev] Subject: ${subject}`);
  console.log(`[mailer:dev] Code: ${code}\n`);
};

const sendCode = async (
  to: string,
  code: string,
  purpose: CodePurpose
): Promise<SendCodeResult> => {
  const isProduction = env.nodeEnv === "production";

  if (env.emailDelivery === "console") {
    if (isProduction) {
      throw new Error("EMAIL_DELIVERY=console cannot be used in production.");
    }

    logDevCode(to, code, purpose.subject);
    return { devCode: code };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: env.mailFrom,
      to,
      subject: purpose.subject,
      html: buildEmailHtml(code, purpose),
      text: buildEmailText(code, purpose),
      ...(env.mailReplyTo ? { replyTo: env.mailReplyTo } : {}),
    });

    if (error) {
      console.error("[mailer] Resend rejected the email:", error);
      throw new Error(
        `Email sending failed: ${error.message || "Resend rejected the request."}`,
        { cause: error }
      );
    }

    console.log(
      `[mailer] Sent "${purpose.subject}" to ${to} (id: ${data?.id ?? "unknown"}).`
    );
    return { messageId: data?.id };
  } catch (error) {
    if (env.emailDelivery === "auto" && !isProduction) {
      console.warn(
        "[mailer] Resend delivery failed in development; falling back to the server console.",
        error instanceof Error ? error.message : error
      );
      logDevCode(to, code, purpose.subject);
      return { devCode: code };
    }

    throw error;
  }
};

export const sendVerificationCode = (to: string, code: string) =>
  sendCode(to, code, EMAIL_PURPOSES.verification);

export const sendPasswordResetCode = (to: string, code: string) =>
  sendCode(to, code, EMAIL_PURPOSES.passwordReset);

export const sendEmailChangeCode = (to: string, code: string) =>
  sendCode(to, code, EMAIL_PURPOSES.emailChange);
