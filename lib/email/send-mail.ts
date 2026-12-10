import nodemailer from "nodemailer";
import { promises as dns } from "node:dns";
import type SMTPTransport from "nodemailer/lib/smtp-transport";
import type { EmailGroupDefinition } from "./email-groups";
import { renderTemplateString } from "./render-template";

export type SmtpEnv = {
  host: string;
  port: number;
  secure: boolean;
  requireTLS: boolean;
  tlsRejectUnauthorized: boolean;
  user: string;
  pass: string;
  from: string;
};

export function getSmtpConfigFromEnv(): SmtpEnv | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT ?? "587");
  const secure =
    process.env.SMTP_SECURE === "true" || process.env.SMTP_SECURE === "1";
  const requireTLS =
    process.env.SMTP_REQUIRE_TLS === "true" ||
    process.env.SMTP_REQUIRE_TLS === "1" ||
    (!secure && port === 587);
  const tlsRejectUnauthorized =
    process.env.SMTP_TLS_REJECT_UNAUTHORIZED === "false" ? false : true;
  const from =
    process.env.EMAIL_FROM?.trim() || `GTAS Costing <${user}>`;

  return {
    host,
    port: Number.isFinite(port) ? port : 587,
    secure,
    requireTLS,
    tlsRejectUnauthorized,
    user,
    pass,
    from,
  };
}

export async function sendGroupMail(params: {
  group: EmailGroupDefinition;
  subject: string;
  html: string;
}): Promise<{ messageId: string }> {
  const cfg = getSmtpConfigFromEnv();
  if (!cfg) {
    throw new Error(
      "SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS (and optionally SMTP_PORT, SMTP_SECURE, EMAIL_FROM)."
    );
  }

  const baseTransportOptions: SMTPTransport.Options = {
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    requireTLS: cfg.requireTLS,
    tls: {
      rejectUnauthorized: cfg.tlsRejectUnauthorized,
    },
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  };

  const sendMailPayload = {
    from: cfg.from,
    to: params.group.to,
    cc: params.group.cc,
    bcc: params.group.bcc,
    subject: params.subject,
    html: params.html,
  };

  const trySend = async (
    options: SMTPTransport.Options
  ): Promise<{ messageId: string }> => {
    const info = await nodemailer.createTransport(options).sendMail(sendMailPayload);
    return { messageId: String(info.messageId ?? "") };
  };

  try {
    return await trySend(baseTransportOptions);
  } catch (error) {
    const smtpErr = error as NodeJS.ErrnoException & { address?: string };
    const errorMessage = String(smtpErr?.message ?? "").toLowerCase();
    const isWrongTlsMode =
      errorMessage.includes("wrong version number") ||
      errorMessage.includes("ssl routines:ssl3_get_record");
    const isIpv6Unreachable =
      smtpErr?.code === "ENETUNREACH" &&
      typeof smtpErr?.address === "string" &&
      smtpErr.address.includes(":");

    if (isWrongTlsMode) {
      // Retry with flipped secure mode to recover from SMTP_PORT/SMTP_SECURE mismatch.
      return await trySend({
        ...baseTransportOptions,
        secure: !baseTransportOptions.secure,
      });
    }

    if (isIpv6Unreachable) {
      const resolved = await dns.lookup(cfg.host, { family: 4 });
      return await trySend({
        ...baseTransportOptions,
        host: resolved.address,
        tls: {
          servername: cfg.host,
        },
      });
    }

    throw error;
  }
}

export async function sendMail(params: {
  to: string[] | string;
  cc?: string[] | string;
  bcc?: string[] | string;
  subject: string;
  html: string;
}): Promise<{ messageId: string }> {
  const cfg = getSmtpConfigFromEnv();
  if (!cfg) {
    throw new Error(
      "SMTP is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS (and optionally SMTP_PORT, SMTP_SECURE, EMAIL_FROM)."
    );
  }

  const normalize = (value?: string[] | string): string[] | undefined => {
    if (!value) return undefined;
    if (Array.isArray(value)) return value.filter(Boolean).map((v) => v.trim()).filter(Boolean);
    const one = value.trim();
    return one ? [one] : undefined;
  };

  const baseTransportOptions: SMTPTransport.Options = {
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    requireTLS: cfg.requireTLS,
    tls: {
      rejectUnauthorized: cfg.tlsRejectUnauthorized,
    },
    auth: {
      user: cfg.user,
      pass: cfg.pass,
    },
  };

  const sendMailPayload = {
    from: cfg.from,
    to: normalize(params.to),
    cc: normalize(params.cc),
    bcc: normalize(params.bcc),
    subject: params.subject,
    html: params.html,
  };

  const trySend = async (
    options: SMTPTransport.Options
  ): Promise<{ messageId: string }> => {
    const info = await nodemailer.createTransport(options).sendMail(sendMailPayload);
    return { messageId: String(info.messageId ?? "") };
  };

  try {
    return await trySend(baseTransportOptions);
  } catch (error) {
    const smtpErr = error as NodeJS.ErrnoException & { address?: string };
    const errorMessage = String(smtpErr?.message ?? "").toLowerCase();
    const isWrongTlsMode =
      errorMessage.includes("wrong version number") ||
      errorMessage.includes("ssl routines:ssl3_get_record");
    const isIpv6Unreachable =
      smtpErr?.code === "ENETUNREACH" &&
      typeof smtpErr?.address === "string" &&
      smtpErr.address.includes(":");

    if (isWrongTlsMode) {
      return await trySend({
        ...baseTransportOptions,
        secure: !baseTransportOptions.secure,
      });
    }

    if (isIpv6Unreachable) {
      const resolved = await dns.lookup(cfg.host, { family: 4 });
      return await trySend({
        ...baseTransportOptions,
        host: resolved.address,
        tls: {
          servername: cfg.host,
          rejectUnauthorized: cfg.tlsRejectUnauthorized,
        },
      });
    }

    throw error;
  }
}

export function buildDefaultVariables(extra?: Record<string, string>) {
  const sentAt = new Date().toISOString();
  return {
    sentAt,
    appName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "GTAS Costing",
    ...extra,
  };
}

export function renderGroupMail(
  group: EmailGroupDefinition,
  variables: Record<string, string>
) {
  const subject = renderTemplateString(group.subjectTemplate, variables);
  const html = renderTemplateString(group.htmlTemplate, variables);
  return { subject, html };
}
