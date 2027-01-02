/**
 * SPIKE account-erasure execution gate.
 *
 * This endpoint intentionally performs NO destructive work. It authenticates the
 * configured owner, validates MFA/AAL2 and an approved request, reads the live
 * preflight, and then fails closed while the live FK/trigger/financial/shared
 * content and Storage manifests remain unverified. Do not add a delete adapter
 * or enable execution until the release gates in the retention policy pass.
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
const EXECUTION_ENABLED = false;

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
const OWNER_EMAIL = (Deno.env.get("SPIKE_ERASURE_OWNER_EMAIL") || "").trim().toLowerCase();
const OWNER_USER_ID = (Deno.env.get("SPIKE_ERASURE_OWNER_USER_ID") || "").trim();

async function adminFetch(path: string, init: RequestInit = {}) {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("server_credentials_unavailable");
  const headers = new Headers(init.headers || {});
  headers.set("apikey", SERVICE_KEY);
  headers.set("Authorization", `Bearer ${SERVICE_KEY}`);
  headers.set("Content-Type", "application/json");
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers, cache: "no-store" });
}

async function userFetch(path: string, token: string) {
  if (!SUPABASE_URL || !ANON_KEY) throw new Error("public_supabase_key_unavailable");
  return fetch(`${SUPABASE_URL}${path}`, {
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    cache: "no-store",
  });
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  try {
    if (!OWNER_EMAIL || !UUID.test(OWNER_USER_ID) || !SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) {
      return json({ error: "erasure_server_configuration_incomplete" }, 503);
    }
    const authorization = request.headers.get("authorization") || "";
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return json({ error: "authentication_required" }, 401);
    const token = match[1];
    const claims = decodeClaims(token);
    if (claims.exp && Number(claims.exp) <= Math.floor(Date.now() / 1000)) return json({ error: "session_expired" }, 401);
    if (claims.sub !== OWNER_USER_ID || claims.aal !== "aal2") return json({ error: "owner_aal2_required" }, 403);

    const authResponse = await userFetch("/auth/v1/user", token);
    if (!authResponse.ok) return json({ error: "caller_jwt_invalid" }, 401);
    const caller = await authResponse.json();
    if (caller.id !== OWNER_USER_ID || String(caller.email || "").toLowerCase() !== OWNER_EMAIL) {
      return json({ error: "configured_owner_identity_required" }, 403);
    }

    const factorResponse = await userFetch("/auth/v1/factors", token);
    if (!factorResponse.ok) return json({ error: "mfa_factor_verification_unavailable" }, 503);
    const factorPayload = await factorResponse.json();
    const factors = Array.isArray(factorPayload) ? factorPayload : (factorPayload?.factors || []);
    if (!Array.isArray(factors) || !factors.some((factor: Record<string, unknown>) => factor.status === "verified")) {
      return json({ error: "verified_mfa_factor_required" }, 403);
    }

    const profileResponse = await adminFetch(`profiles?id=eq.${encodeURIComponent(OWNER_USER_ID)}&select=id,role,account_status&limit=2`);
    if (!profileResponse.ok) throw new Error("owner_profile_lookup_failed");
    const profiles = await profileResponse.json();
    if (!Array.isArray(profiles) || profiles.length !== 1 || profiles[0].role !== "admin" || profiles[0].account_status !== "active") {
      return json({ error: "active_owner_profile_required" }, 403);
    }

    const body = await request.json().catch(() => null);
    const requestId = String(body?.request_id || "");
    if (!UUID.test(requestId)) return json({ error: "valid_request_id_required" }, 400);
    const requestResponse = await adminFetch(`spike_account_deletion_requests?id=eq.${encodeURIComponent(requestId)}&select=id,target_user_id,status&limit=2`);
    if (!requestResponse.ok) throw new Error("deletion_request_lookup_failed");
    const requests = await requestResponse.json();
    if (!Array.isArray(requests) || requests.length !== 1) return json({ error: "deletion_request_not_found" }, 404);
    const deletionRequest = requests[0];
    if (deletionRequest.status !== "approved_for_erasure") return json({ error: "approved_request_required" }, 409);
    if (!UUID.test(String(deletionRequest.target_user_id || "")) || deletionRequest.target_user_id === OWNER_USER_ID) {
      return json({ error: "target_owner_or_invalid_target_protected" }, 403);
    }

    const holdsResponse = await adminFetch(`spike_account_erasure_holds?target_user_id=eq.${encodeURIComponent(deletionRequest.target_user_id)}&released_at=is.null&review_at=gte.${encodeURIComponent(new Date().toISOString())}&select=id&limit=1`);
    if (!holdsResponse.ok) throw new Error("hold_lookup_failed");
    if ((await holdsResponse.json()).length) return json({ error: "active_erasure_hold" }, 423);

    // The deployed RPC is read-only and expects p_request_id. Forward the caller JWT
    // so auth.uid() and the existing owner/MFA database guard remain effective.
    const exactPreflight = await fetch(`${SUPABASE_URL}/rest/v1/rpc/spike_admin_account_erasure_preflight`, {
      method: "POST",
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_request_id: requestId }), cache: "no-store",
    });
    if (!exactPreflight.ok) return json({ error: "owner_preflight_failed", detail: `HTTP ${exactPreflight.status}` }, 503);
    const preflight = await exactPreflight.json();
    if (preflight?.safe_to_erase !== true || preflight?.permanent_erasure !== true) {
      return json({
        ok: false,
        status: "blocked",
        permanent_erasure: false,
        request_id: requestId,
        blockers: preflight?.database_blockers || [],
        unresolved: ["No verified end-to-end erasure executor is installed.", "Live FK/trigger/financial/shared-content/Storage dependency gates are not fully attested."],
      }, 423);
    }

    // Deliberate permanent fail-closed switch. Even a future permissive preflight
    // cannot activate deletion until this source constant and release process are
    // changed after isolated end-to-end evidence has been reviewed.
    if (!EXECUTION_ENABLED) return json({ error: "permanent_erasure_disabled_pending_release_gates", permanent_erasure: false }, 423);
    return json({ error: "erasure_executor_not_implemented", permanent_erasure: false }, 501);
  } catch (error) {
    console.error("[SPIKE account erasure] blocked", error);
    return json({ error: "account_erasure_blocked" }, 503);
  }
});
