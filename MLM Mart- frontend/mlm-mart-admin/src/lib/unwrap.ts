// Reads a list from { success, data: { <key>: [...] } } or { data: [...] }
export function unwrap<T>(res: any, key: string): T[] {
  const body = res?.data;
  const inner = body?.data ?? body;
  if (Array.isArray(inner)) return inner as T[];
  return (inner?.[key] ?? []) as T[];
}

// Reads pagination pages count if present
export function pagesOf(res: any): number {
  const body = res?.data;
  const inner = body?.data ?? body;
  return inner?.pagination?.pages ?? 1;
}

// Image/video can be a string or a Cloudinary object
export function fileUrl(v: any): string | undefined {
  if (!v) return undefined;
  return typeof v === "string" ? v : v.url ?? v.secure_url;
}

export function nameOf(v?: { name?: string } | string | null): string {
  if (!v) return "-";
  return typeof v === "string" ? v : v.name ?? "-";
}

export function errMsg(err: any, fallback: string): string {
  return err?.response?.data?.message || fallback;
}