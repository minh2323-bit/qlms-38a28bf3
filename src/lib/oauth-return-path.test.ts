import { expect, test } from "bun:test";
import { oauthReturnPath } from "./oauth-return-path";

test("keeps the consent URL with its authorization id", () => {
  expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc")).toBe("/.lovable/oauth/consent?authorization_id=abc");
});

test("rejects external, network-path and backslash targets", () => {
  for (const bad of ["https://evil.example/x", "//evil.example", "/\\evil.example/", "/a\nb", "", undefined, 5]) {
    expect(oauthReturnPath(bad)).toBe("/");
  }
});
