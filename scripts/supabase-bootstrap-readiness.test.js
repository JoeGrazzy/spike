import test from "node:test";
import assert from "node:assert/strict";
import { inspectFreshProjectReadiness } from "./check-supabase-bootstrap-readiness.js";

const root = new URL("..", import.meta.url).pathname;

test("fresh-project readiness fails closed while historical gaps and quarantined placeholders remain", () => {
  const result = inspectFreshProjectReadiness(root);
  assert.equal(result.ready, false);
  assert.equal(result.activeCount, 31);
  assert.equal(result.placeholderCount, 77);
  assert.equal(result.missingSourceCount, 6);
  assert.equal(result.staleActiveCount, 0);
  assert.equal(result.findings.length, 0, "the checked-in inventory and active directory should agree");
});

test("fresh-project readiness verifies that the database contract inventory is present", () => {
  const result = inspectFreshProjectReadiness(root);
  assert.equal(result.ready, false);
  assert.equal(result.missingSourceCount, 6);
});
