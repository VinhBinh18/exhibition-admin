/**
 * Thay thế placeholder dạng {{key}} trong chuỗi template.
 */
export function renderTemplateString(
  template: string,
  variables: Record<string, string>
): string {
  return template.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, rawKey) => {
    const key = String(rawKey).trim();
    return variables[key] ?? "";
  });
}
