import dns from "dns/promises";
import net from "net";

/**
 * SSRF Security Guard
 * Strictly verifies user-submitted URLs to prevent Server-Side Request Forgery (SSRF),
 * local network scanning, loopback access, and cloud metadata theft.
 */

// Blocked private and link-local IPv4 CIDRs
const BLOCKED_IPV4_RANGES = [
  { start: "0.0.0.0", end: "0.255.255.255" },          // Current network
  { start: "10.0.0.0", end: "10.255.255.255" },        // RFC 1918 Private
  { start: "100.64.0.0", end: "100.127.255.255" },    // Shared Address (Carrier-grade NAT)
  { start: "127.0.0.0", end: "127.255.255.255" },      // Loopback
  { start: "169.254.0.0", end: "169.254.255.255" },    // Link-local / Cloud Metadata (169.254.169.254)
  { start: "172.16.0.0", end: "172.31.255.255" },      // RFC 1918 Private
  { start: "192.0.0.0", end: "192.0.0.255" },          // IETF Protocol
  { start: "192.0.2.0", end: "192.0.2.255" },          // TEST-NET-1
  { start: "192.168.0.0", end: "192.168.255.255" },    // RFC 1918 Private
  { start: "198.18.0.0", end: "198.19.255.255" },      // Network Interconnect Device Benchmark
  { start: "198.51.100.0", end: "198.51.100.255" },    // TEST-NET-2
  { start: "203.0.113.0", end: "203.0.113.255" },      // TEST-NET-3
  { start: "224.0.0.0", end: "239.255.255.255" },      // Multicast
  { start: "240.0.0.0", end: "255.255.255.255" },      // Reserved for future use
  { start: "255.255.255.255", end: "255.255.255.255" },// Broadcast
];

function ipToLong(ip: string): number {
  return (
    ip
      .split(".")
      .reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0) >>> 0
  );
}

function isPrivateIPv4(ip: string): boolean {
  const ipNum = ipToLong(ip);
  return BLOCKED_IPV4_RANGES.some(({ start, end }) => {
    return ipNum >= ipToLong(start) && ipNum <= ipToLong(end);
  });
}

function isPrivateIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  // IPv6 Loopback (::1)
  if (normalized === "::1" || normalized === "0:0:0:0:0:0:0:1") return true;
  // IPv6 Unspecified (::)
  if (normalized === "::" || normalized === "0:0:0:0:0:0:0:0") return true;
  // Unique Local Address (fc00::/7)
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true;
  // Link-Local Unicast (fe80::/10)
  if (
    normalized.startsWith("fe8") ||
    normalized.startsWith("fe9") ||
    normalized.startsWith("fea") ||
    normalized.startsWith("feb")
  ) {
    return true;
  }
  // IPv4-mapped IPv6 (::ffff:127.0.0.1)
  if (normalized.startsWith("::ffff:")) {
    const ipv4Part = normalized.replace("::ffff:", "");
    if (net.isIPv4(ipv4Part)) {
      return isPrivateIPv4(ipv4Part);
    }
  }
  return false;
}

export function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    return isPrivateIPv4(ip);
  }
  if (net.isIPv6(ip)) {
    return isPrivateIPv6(ip);
  }
  return true; // Unknown IP formats are treated as unsafe
}

export interface SSRFValidationResult {
  isValid: boolean;
  sanitizedUrl?: string;
  resolvedIp?: string;
  error?: string;
}

/**
 * Validates that a user-provided URL is strictly safe for server-side outbound HTTP requests.
 */
export async function validateSafeUrl(rawUrl: string): Promise<SSRFValidationResult> {
  if (!rawUrl || typeof rawUrl !== "string") {
    return { isValid: false, error: "Empty or invalid URL provided." };
  }

  const trimmed = rawUrl.trim();
  let parsed: URL;

  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, error: "The provided string is not a valid standard URL." };
  }

  // 1. Only allow HTTP and HTTPS
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return {
      isValid: false,
      error: `Forbidden protocol "${parsed.protocol}". Only HTTP and HTTPS are permitted.`,
    };
  }

  // 2. Disallow credentials embedded in URL (e.g. http://user:pass@domain.com)
  if (parsed.username || parsed.password) {
    return {
      isValid: false,
      error: "URLs containing embedded user credentials are not allowed.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 3. Block localhost string variations
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname === "local" ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal")
  ) {
    return {
      isValid: false,
      error: "Access to localhost and internal domain names is blocked.",
    };
  }

  // 4. If hostname is directly an IP address
  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      return {
        isValid: false,
        error: `Access to private or local IP address ${hostname} is forbidden.`,
      };
    }
    return { isValid: true, sanitizedUrl: parsed.toString(), resolvedIp: hostname };
  }

  // 5. Resolve DNS records and verify all resolved IP addresses
  try {
    const lookup = await dns.lookup(hostname, { all: true });

    if (!lookup || lookup.length === 0) {
      return { isValid: false, error: `Domain ${hostname} could not be resolved.` };
    }

    for (const record of lookup) {
      if (isPrivateIp(record.address)) {
        return {
          isValid: false,
          error: `Domain ${hostname} resolves to blocked internal IP address (${record.address}).`,
        };
      }
    }

    return {
      isValid: true,
      sanitizedUrl: parsed.toString(),
      resolvedIp: lookup[0].address,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "DNS lookup failed";
    return { isValid: false, error: `Failed to resolve host ${hostname}: ${message}` };
  }
}
