# VideoFlow Security Architecture & Hardening

Security is treated as a foundational requirement in VideoFlow. Because the application handles user-submitted URLs and multimedia processing, strict isolation policies are applied at every layer.

---

## 1. Server-Side Request Forgery (SSRF) Guard
Located at `/lib/security/ssrf.ts`.

### Threat Vector
Attackers submitting URLs pointing to internal infrastructure, loopback addresses (`127.0.0.1`), local Docker containers, cloud hypervisor metadata endpoints (`169.254.169.254`), or initiating internal network port scans.

### Implementation Defenses
- **Protocol Whitelisting**: Strictly restricts requests to `http:` and `https:`. Blocks `file:`, `gopher:`, `ftp:`, `data:`, `blob:`.
- **IP Range Filtering**: Evaluates IP addresses against blocked RFC subnets:
  * `0.0.0.0/8` (Current network)
  * `10.0.0.0/8` (Private RFC 1918)
  * `100.64.0.0/10` (Carrier-grade NAT)
  * `127.0.0.0/8` (Loopback)
  * `169.254.0.0/16` (Link-local & AWS/GCP/Azure Cloud Metadata `169.254.169.254`)
  * `172.16.0.0/12` (Private RFC 1918)
  * `192.168.0.0/16` (Private RFC 1918)
  * `fc00::/7` & `fe80::/10` (IPv6 ULA & Link-local)
- **Pre-Resolution DNS Check**: Resolves all DNS `A` and `AAAA` records using `dns/promises` before dispatching any outbound network socket.
- **Credential Stripping**: Rejects URLs containing inline basic authentication credentials (`http://user:pass@host`).

---

## 2. Command Injection & Subprocess Sandboxing
Located at `/lib/processing/ffmpeg.ts`.

### Threat Vector
Attackers embedding shell metacharacters (`;`, `&`, `|`, `` ` ``, `$()`) into video filenames, parameters, or timestamps.

### Implementation Defenses
- **Zero Shell Concatenation**: Child processes are executed exclusively via Node.js `child_process.spawn()` passing discrete argument arrays (`string[]`). The `shell: true` option is strictly forbidden.
- **Typed Numeric Validation**: Timestamps, frame rates, and dimensions are parsed as strict JavaScript floats or integers before entering the argument array.
- **Abort Signal Termination**: Long-running jobs attach `AbortSignal` listeners that send `SIGKILL` if a timeout or cancellation is received.

---

## 3. Path Traversal & Storage Isolation
Located at `/lib/storage/storage.ts`.

### Threat Vector
Submitting filenames such as `../../../../etc/passwd` to read or overwrite arbitrary operating system files.

### Implementation Defenses
- **UUID Renaming**: Stored files are immediately renamed to cryptographically random UUIDv4 identifiers (e.g. `d3b07384-d113-4672-9c79-847253b76251.mp4`).
- **Extension Sanitization**: Extensions are stripped of any non-alphanumeric character using `replace(/[^a-z0-9]/g, '')`.
- **Path Confinement**: All reading and streaming operations resolve strictly within designated storage directories (`storage/temp`, `storage/uploads`, `storage/processed`).

---

## 4. Authentication, Sessions & RBAC
- **Password Security**: Passwords hashed using `bcrypt` with salt rounds >= 12.
- **Session Tokens**: Cryptographically signed JSON Web Tokens (JWT) stored in HTTP-Only, SameSite=Lax cookies, inaccessible to client-side JavaScript.
- **Role Separation**: Administrative endpoints (`/api/admin/*`) enforce database role checks (`role === "ADMIN"`), preventing privilege escalation.
