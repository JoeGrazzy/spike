/**
 * SPIKE immediate account erasure.
 *
 * The Admin action is synchronous and creates no pending/review request. It
 * requires the configured owner at AAL2, an exact username confirmation, and a
 * database preflight that proves there are no restrictive FKs, active holds,
 * Supabase Storage objects, or unsupported Cloudinary assets. Blocked users stay
 * active and receive the exact safe blocker list. Auth deletion runs last.
 */
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://spike.social",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function decodeClaims(token: string): Record<string, unknown> {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("invalid_jwt");
  const encoded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(encoded + "=".repeat((4 - encoded.length % 4) % 4));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
}

const SUPABASE_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/$/, "");
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || (() => {
  try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default || ""; }
  catch { return ""; }
})();
// This is the same single owner identity already enforced by the Admin UI and
// private.is_admin(). No extra deployment secrets are needed for this guard.
const OWNER_EMAIL = "eletexjoeytex@gmail.com";

async function adminFetch(path: string, init: RequestInit = {}) {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("server_credentials_unavailable");
  const headers = new Headers(init.headers || {});
  headers.set("apikey", SERVICE_KEY);
  headers.set("Authorization", `Bearer ${SERVICE_KEY}`);
  headers.set("Content-Type", "application/json");
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers, cache: "no-store" });
}

async function userFetch(path: string, token: string, init: RequestInit = {}) {
  if (!SUPABASE_URL || !ANON_KEY) throw new Error("public_supabase_key_unavailable");
  const headers = new Headers(init.headers || {});
  headers.set("apikey", ANON_KEY);
  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");
  return fetch(`${SUPABASE_URL}${path}`, { ...init, headers, cache: "no-store" });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  try {
    if (!SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) {
      return json({ error: "erasure_server_configuration_incomplete" }, 503);
    }
    const authorization = request.headers.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return json({ error: "authentication_required" }, 401);
    const token = match[1];
    const claims = decodeClaims(token);
    if (Number(claims.exp || 0) <= Math.floor(Date.now() / 1000)) return json({ error: "session_expired" }, 401);
    if (typeof claims.sub !== "string" || !UUID.test(claims.sub) || claims.aal !== "aal2") return json({ error: "owner_aal2_required" }, 403);

    const authResponse = await userFetch("/auth/v1/user", token);
    if (!authResponse.ok) return json({ error: "caller_jwt_invalid" }, 401);
    const caller = await authResponse.json();
    if (caller.id !== claims.sub || String(caller.email || "").toLowerCase() !== OWNER_EMAIL) {
      return json({ error: "configured_owner_identity_required" }, 403);
    }

    const factorResponse = await userFetch("/auth/v1/factors", token);
    if (!factorResponse.ok) return json({ error: "mfa_factor_verification_unavailable" }, 503);
    const factorPayload = await factorResponse.json();
    const factors = Array.isArray(factorPayload) ? factorPayload : (factorPayload?.factors || []);
    if (!Array.isArray(factors) || !factors.some((factor: Record<string, unknown>) => factor.status === "verified")) {
      return json({ error: "verified_mfa_factor_required" }, 403);
    }

    const ownerProfileResponse = await adminFetch(`profiles?id=eq.${encodeURIComponent(caller.id)}&select=id,role,account_status&limit=2`);
    if (!ownerProfileResponse.ok) throw new Error("owner_profile_lookup_failed");
    const ownerProfiles = await ownerProfileResponse.json();
    if (!Array.isArray(ownerProfiles) || ownerProfiles.length !== 1 || ownerProfiles[0].role !== "admin" || ownerProfiles[0].account_status !== "active") {
      return json({ error: "active_owner_profile_required" }, 403);
    }

    const body = await request.json().catch(() => null);
    const targetUserId = String(body?.target_user_id || "");
    const confirmedUsername = String(body?.confirm_username || "").trim().toLowerCase();
    if (!UUID.test(targetUserId)) return json({ error: "valid_target_user_id_required" }, 400);
    if (targetUserId === caller.id) return json({ error: "owner_account_protected" }, 403);

    const targetResponse = await adminFetch(`profiles?id=eq.${encodeURIComponent(targetUserId)}&select=id,username&limit=2`);
    if (!targetResponse.ok) throw new Error("target_profile_lookup_failed");
    const targets = await targetResponse.json();
    if (!Array.isArray(targets) || targets.length !== 1) return json({ error: "target_account_not_found" }, 404);
    const target = targets[0];
    if (!confirmedUsername || confirmedUsername !== String(target.username || "").toLowerCase()) {
      return json({ error: "username_confirmation_mismatch" }, 400);
    }

    const preflightResponse = await userFetch("/rest/v1/rpc/spike_admin_immediate_erasure_preflight", token, {
      method: "POST",
      body: JSON.stringify({ p_target_user_id: targetUserId }),
    });
    if (!preflightResponse.ok) return json({ error: "immediate_erasure_preflight_failed" }, 503);
    const preflight = await preflightResponse.json();
    if (preflight?.safe_to_delete !== true) {
      return json({
        ok: false,
        status: "blocked",
        permanent_erasure: false,
        pending_review_cleared: preflight?.pending_review_cleared === true,
        blockers: Array.isArray(preflight?.database_blockers) ? preflight.database_blockers : [],
        message: "This account was not deleted. It is not in a pending deletion review.",
      });
    }

    const deleteUrl = `${SUPABASE_URL}/auth/v1/admin/users/${encodeURIComponent(targetUserId)}`;
    const deleted = await fetch(deleteUrl, {
      method: "DELETE",
      headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
      cache: "no-store",
    });
    if (!deleted.ok) {
      // A transport/5xx response can arrive after Auth committed the delete.
      // Read back the user before reporting failure so retries are safe.
      const verify = await fetch(deleteUrl, {
        method: "GET",
        headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
        cache: "no-store",
      }).catch(() => null);
      if (!verify || verify.status !== 404) {
        return json({
          error: "auth_delete_failed",
          permanent_erasure: false,
          message: "Deletion could not be confirmed. Check the account before retrying.",
        }, 503);
      }
    }

    const completedAt = new Date().toISOString();
    const erasureReference = crypto.randomUUID();
    let receiptRecorded = false;
    try {
      const receipt = await adminFetch("rpc/spike_record_account_erasure_receipt", {
        method: "POST",
        body: JSON.stringify({
          p_erasure_reference: erasureReference,
          p_requested_at: completedAt,
          p_completed_at: completedAt,
          p_phase_evidence: { preflight_passed: true, storage_clear: true, auth_deleted: true },
        }),
      });
      receiptRecorded = receipt.ok;
    } catch { receiptRecorded = false; }

    return json({
      ok: true,
      status: "deleted",
      permanent_erasure: true,
      receipt_recorded: receiptRecorded,
      erasure_reference: erasureReference,
      message: "The account was permanently deleted.",
    });
  } catch (error) {
    console.error("[SPIKE immediate account erasure] blocked", error);
    return json({ error: "account_erasure_blocked", message: "The account was not deleted." }, 503);
  }
});
