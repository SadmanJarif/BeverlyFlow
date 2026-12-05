/**
 * Allow only a single leading "/" in-app relative path.
 * Rejects "//", "/\\", schemes (http:, javascript:, etc.), and ASCII control chars.
 * Falls back to "/dashboard".
 */
export function sanitizeRedirect(raw: string | null | undefined): string {
  if (!raw) return "/dashboard";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return "/dashboard";
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return "/dashboard";
  if (trimmed.includes("\\") || trimmed.includes("://")) return "/dashboard";
  // Reject control characters (0x00-0x1F, 0x7F)
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) return "/dashboard";
  // Reject scheme-like prefix before first slash/query/hash (e.g., /javascript:...)
  const firstSegment = trimmed.slice(1).split(/[/?#]/)[0];
  if (firstSegment.includes(":")) return "/dashboard";
  return trimmed;
}
