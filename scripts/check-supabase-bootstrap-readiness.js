import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const PLACEHOLDER_SHA256 = "4e3f538218f70111900784ba2d1c83497ed7419aad87675c4f5a72b1779c14a4";

export function inspectFreshProjectReadiness(root = process.cwd()) {
  const supabaseDir = path.join(root, "supabase");
  const inventoryPath = path.join(supabaseDir, "FRESH_PROJECT_MIGRATION_INVENTORY.json");
  const contractPath = path.join(supabaseDir, "SPIKE_DATABASE_CONTRACT_INVENTORY.json");
  const activeDir = path.join(supabaseDir, "migrations");
  const findings = [];

  if (!fs.existsSync(inventoryPath)) {
    return { ready: false, error: "Fresh Supabase migration inventory is missing.", findings };
  }
  if (!fs.existsSync(activeDir)) {
    return { ready: false, error: "Supabase active migrations directory is missing.", findings };
  }

  const inventory = JSON.parse(fs.readFileSync(inventoryPath, "utf8"));
  const activeFiles = fs.readdirSync(activeDir).filter(name => name.endsWith(".sql")).sort();
  const staleActive = activeFiles.filter(name => /retired_legacy_migration/i.test(name));
  const emptyActive = activeFiles.filter(name => fs.statSync(path.join(activeDir, name)).size === 0);
  const placeholderActive = activeFiles.filter(name => {
    const digest = createHash("sha256").update(fs.readFileSync(path.join(activeDir, name))).digest("hex");
    return digest === PLACEHOLDER_SHA256;
  });

  if (inventory.active_migration_count !== activeFiles.length) {
    findings.push(`Migration inventory drift: records ${inventory.active_migration_count} active files, directory contains ${activeFiles.length}.`);
  }
  if (emptyActive.length) findings.push(`Empty active SQL migrations: ${emptyActive.join(", ")}.`);
  if (placeholderActive.length) findings.push(`Known no-op placeholder SQL remains active: ${placeholderActive.join(", ")}.`);
  if (staleActive.length) findings.push(`Retired migration files remain active: ${staleActive.join(", ")}.`);
  if (!fs.existsSync(contractPath)) {
    findings.push("SPIKE database contract inventory is missing.");
  } else {
    const contract = JSON.parse(fs.readFileSync(contractPath, "utf8"));
    for (const key of ["table_references", "rpc_references", "storage_bucket_references"]) {
      if (!contract[key] || typeof contract[key] !== "object" || Array.isArray(contract[key])) {
        findings.push(`Database contract inventory is missing a valid ${key} map.`);
      }
    }
  }

  const missingSources = Array.isArray(inventory.missing_historical_sources) ? inventory.missing_historical_sources : [];
  const placeholderCount = Number(inventory.placeholder_count ?? 0);
  const unsafeQuarantine = Boolean(inventory.quarantined_unsafe_migration);
  const ready = findings.length === 0 && placeholderCount === 0 && missingSources.length === 0 && !unsafeQuarantine;

  return {
    ready,
    activeCount: activeFiles.length,
    placeholderCount,
    missingSourceCount: missingSources.length,
    staleActiveCount: staleActive.length,
    findings,
    missingSources,
    hasUnsafeQuarantine: unsafeQuarantine,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = inspectFreshProjectReadiness();
  if (result.error) {
    console.error(result.error);
    process.exit(2);
  }
  console.log(`Fresh Supabase migration readiness: ${result.activeCount} active SQL files; ${result.placeholderCount} legacy placeholders quarantined; ${result.missingSourceCount} historical source gaps; ${result.staleActiveCount} retired files still active.`);
  for (const finding of result.findings) console.error(`AUDIT: ${finding}`);
  if (!result.ready) {
    console.error("NO-GO: do not apply this migration directory to a fresh Supabase project. A complete, reviewed baseline and clean-install test are still required. See SUPABASE_FRESH_PROJECT_READINESS.md.");
    process.exit(1);
  }
  console.log("PASS: source inventory is internally consistent. This is not a substitute for clean-install integration testing.");
}
