import { describe, it, expect } from "vitest";
import { AuthService } from "@/lib/auth/auth";

describe("Auth Service Security", () => {
  it("should hash passwords securely and verify matches", async () => {
    const raw = "SuperSecretPassword123!";
    const hash = await AuthService.hashPassword(raw);

    expect(hash).not.toBe(raw);
    expect(await AuthService.comparePassword(raw, hash)).toBe(true);
    expect(await AuthService.comparePassword("WrongPassword", hash)).toBe(false);
  });

  it("should generate and verify signed JWT session tokens", () => {
    const token = AuthService.createToken({ userId: "user-123", role: "USER" });
    expect(token).toBeDefined();

    const decoded = AuthService.verifyToken(token);
    expect(decoded?.userId).toBe("user-123");
    expect(decoded?.role).toBe("USER");

    // Invalid token check
    expect(AuthService.verifyToken("invalid.token.signature")).toBeNull();
  });
});
