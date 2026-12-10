/**
 * Danh sách nhóm gửi mail + template theo nhóm.
 * Chỉnh sửa recipients / nội dung tại đây hoặc tách sang DB sau.
 */
export type EmailGroupDefinition = {
  id: string;
  /** Hiển thị UI / log */
  label: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  /** Tiêu đề mail (hỗ trợ {{placeholder}}) */
  subjectTemplate: string;
  /** HTML body (hỗ trợ {{placeholder}}) */
  htmlTemplate: string;
};

export const EMAIL_GROUPS: EmailGroupDefinition[] = [
  {
    id: "consumption",
    label: "Internal Costing - Send request",
    to: ["ndthuan2@ppj-international.com"],
    subjectTemplate: "[GTAS] {{title}}",
    htmlTemplate: `
      <h2>{{title}}</h2>
      <p>{{message}}</p>
      <hr />
      <p style="color:#666;font-size:12px">Thời gian: {{sentAt}}</p>
    `.trim(),
  },
];

const byId = new Map(EMAIL_GROUPS.map((g) => [g.id, g]));

export function getEmailGroupOrThrow(groupId: string): EmailGroupDefinition {
  const g = byId.get(groupId);
  if (!g) {
    throw new Error(`Unknown email group: ${groupId}`);
  }
  return g;
}

export function listEmailGroupSummaries() {
  return EMAIL_GROUPS.map((g) => ({
    id: g.id,
    label: g.label,
    recipientCount: g.to.length + (g.cc?.length ?? 0) + (g.bcc?.length ?? 0),
  }));
}
