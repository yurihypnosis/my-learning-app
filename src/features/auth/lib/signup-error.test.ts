import { describe, expect, it } from "vitest";
import { signupErrorMessage } from "./signup-error";

describe("signupErrorMessage", () => {
  it("maps known codes to Japanese guidance", () => {
    expect(signupErrorMessage({ code: "user_already_exists" })).toContain("すでに登録");
    expect(signupErrorMessage({ code: "weak_password" })).toContain("別のパスワード");
    expect(signupErrorMessage({ code: "email_address_invalid" })).toContain("形式");
    expect(signupErrorMessage({ code: "over_email_send_rate_limit" })).toContain("しばらく待って");
  });
  it("treats HTTP 429 as rate limit", () => {
    expect(signupErrorMessage({ status: 429 })).toContain("しばらく待って");
  });
  it("never leaks the raw server message", () => {
    const msg = signupErrorMessage({ code: "unexpected", message: "Database error saving new user" });
    expect(msg).not.toMatch(/Database|error saving/i);
    expect(msg).toContain("登録に失敗しました");
  });
});
