/**
 * Validates that a user-supplied image URL is strictly public HTTPS and not targeting
 * localhost, private IPv4/IPv6 ranges, link-local metadata endpoints, or internal TLDs.
 */
export function validateSafePublicImageUrl(raw: string): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) {
    return { ok: false, error: "Please enter a valid image URL." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Invalid URL format." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Only HTTPS image URLs are allowed." };
  }

  if (parsed.username || parsed.password) {
    return { ok: false, error: "URLs with embedded credentials are not allowed." };
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    !host ||
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "::" ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80")
  ) {
    return { ok: false, error: "Private or local network URLs are blocked." };
  }

  // Block raw IPv4 private / loopback / link-local / CGNAT ranges
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ipv4) {
    const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    ) {
      return { ok: false, error: "Private IP address URLs are blocked." };
    }
  }

  // Must contain a dot (public hostname)
  if (!host.includes(".")) {
    return { ok: false, error: "Please provide a full public HTTPS image URL." };
  }

  return { ok: true, url: parsed };
}
