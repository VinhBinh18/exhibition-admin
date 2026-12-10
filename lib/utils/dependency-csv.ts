/** Preserve first occurrence order while removing duplicates. */
function distinctPreserveOrder(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values) {
    if (seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}

/** Join non-empty values as distinct CSV (preserves first occurrence order). */
export function joinDistinctNonEmptyCsv(values: string[]): string {
  return distinctPreserveOrder(
    values.map((value) => String(value ?? "").trim()).filter((value) => value.length > 0)
  ).join(",");
}

/** CSV color/size ID: null/empty id → "0", distinct values only. */
export function formatDependencyIdCsv(
  ids: Array<string | number | null | undefined>
): string {
  const normalized = ids.map((id) => {
    const trimmed = String(id ?? "").trim();
    return trimmed.length > 0 ? trimmed : "0";
  });
  return distinctPreserveOrder(normalized).join(",");
}
