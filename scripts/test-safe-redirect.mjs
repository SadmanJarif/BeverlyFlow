import assert from "node:assert/strict";
import { sanitizeRedirect } from "../src/web/lib/safe-redirect.ts";

const cases = [
  [null, "/dashboard"],
  [undefined, "/dashboard"],
  ["", "/dashboard"],
  ["/dashboard", "/dashboard"],
  ["/pricing?checkout=grow.monthly.0#pricing", "/pricing?checkout=grow.monthly.0#pricing"],
  ["/?checkout=starter.yearly.1#pricing", "/?checkout=starter.yearly.1#pricing"],
  ["//evil.com", "/dashboard"],
  ["//evil.com/path", "/dashboard"],
  ["/\\evil.com", "/dashboard"],
  ["https://evil.com", "/dashboard"],
  ["javascript:alert(1)", "/dashboard"],
  ["/javascript:alert(1)", "/dashboard"],
  ["/foo\nbar", "/dashboard"],
  ["/foo\rbar", "/dashboard"],
  ["/foo\\bar", "/dashboard"],
  ["/foo?next=https://evil.com", "/dashboard"],
];

for (const [input, expected] of cases) {
  assert.equal(sanitizeRedirect(input), expected, `Failed for input: ${JSON.stringify(input)}`);
}

console.log(`safe-redirect: ${cases.length}/${cases.length} passed`);
