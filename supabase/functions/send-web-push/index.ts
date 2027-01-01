import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});
const constantTimeEqual = (a: string, b: string) => {
  const encoder = new TextEncoder();
  const aa = encoder.encode(a);
  const bb = encoder.encode(b);
  if (aa.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < aa.length; i++) diff |= aa[i] ^ bb[i];
  return diff === 0;
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  ?? (() => {
    try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default; }
    catch { return undefined; }
  })();

async function adminFetch(path: string, init: RequestInit = {}) {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("Supabase server credentials are unavailable.");
  const headers = new Headers(init.headers || {});
  headers.set("apikey", SERVICE_KEY);
  headers.set("Authorization", `Bearer ${SERVICE_KEY}`);
  headers.set("Content-Type", "application/json");
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers });
}

async function loadSecrets() {
  const response = await adminFetch("rpc/spike_web_push_get_secrets", { method: "POST", body: "{}" });
  if (!response.ok) throw new Error(`Could not load push signing configuration (${response.status}).`);
  return await response.json() as Record<string, string>;
}

const preferenceKey: Record<string, string> = {
  like: "likes",
  comment: "comments",
  mention: "mentions",
  follow_accepted: "follows",
  follow_request: "friend_requests",
  friend_request: "friend_requests",
  message: "messages",
  room_invite: "messages",
  wallet: "coins",
  announcement: "announcements",
  system: "system",
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const secrets = await loadSecrets();
    const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || "";
    if (!secrets.spike_web_push_webhook_token || !constantTimeEqual(supplied, secrets.spike_web_push_webhook_token)) {
      return json({ error: "unauthorized" }, 401);
    }
    if (!secrets.spike_web_push_vapid_public || !secrets.spike_web_push_vapid_private) {
      return json({ error: "push_signing_not_configured" }, 503);
    }

    const payload = await request.json();
    const record = payload?.record;
    if (payload?.type !== "INSERT" || payload?.table !== "notifications" || payload?.schema !== "public" || !record?.id || !record?.user_id) {
      return json({ error: "invalid_notification_event" }, 400);
    }
    const userId = String(record.user_id);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)) {
      return json({ error: "invalid_recipient" }, 400);
    }

    const prefResponse = await adminFetch(`spike_notification_preferences?user_id=eq.${encodeURIComponent(userId)}&select=preferences&limit=1`);
    if (!prefResponse.ok) throw new Error(`Preference lookup failed (${prefResponse.status}).`);
    const prefRows = await prefResponse.json();
    const preferences = prefRows?.[0]?.preferences || {};
    const key = preferenceKey[String(record.type || "").toLowerCase()] || "system";
    if (preferences[key] === false) return json({ ok: true, skipped: "user_preference" });

    const subsResponse = await adminFetch(`spike_push_subscriptions?user_id=eq.${encodeURIComponent(userId)}&disabled_at=is.null&select=id,endpoint,p256dh,auth,content_encoding`);
    if (!subsResponse.ok) throw new Error(`Subscription lookup failed (${subsResponse.status}).`);
    const subscriptions = await subsResponse.json();
    if (!Array.isArray(subscriptions) || subscriptions.length === 0) return json({ ok: true, sent: 0, skipped: "no_subscriptions" });

    webpush.setVapidDetails("mailto:push@spike.social", secrets.spike_web_push_vapid_public, secrets.spike_web_push_vapid_private);
    let destination = "/notifications.html";
    const notificationType = String(record.type || "").toLowerCase();
    const entityType = String(record.entity_type || "").toLowerCase();
    const entityId = String(record.entity_id || "").trim();
    if (entityId && (notificationType.includes("message") || notificationType === "dm" || entityType === "message" || entityType === "conversation")) {
      let conversationId = entityId;
      let messageId = "";
      if (entityType === "message" || (notificationType.includes("message") && entityType !== "conversation")) {
        conversationId = "";
        const messageResponse = await adminFetch(`messages?id=eq.${encodeURIComponent(entityId)}&select=id,conversation_id&limit=1`);
        if (messageResponse.ok) {
          const messageRows = await messageResponse.json();
          if (messageRows?.[0]?.conversation_id) {
            conversationId = String(messageRows[0].conversation_id);
            messageId = String(messageRows[0].id);
          }
        }
      }
      if (/^[0-9a-f-]{36}$/i.test(conversationId)) {
        const params = new URLSearchParams({ conversation_id: conversationId });
        if (messageId) params.set("message_id", messageId);
        destination = `/message.html?${params.toString()}`;
      }
    } else if (entityId && (entityType === "post" || entityType === "feed_post")) {
      destination = `/feed.html?post_id=${encodeURIComponent(entityId)}`;
    }
    const notification = {
      title: String(record.title || "SPIKE notification").slice(0, 120),
      body: String(record.body || "You have new activity on SPIKE.").slice(0, 220),
      icon: "/assets/icon/icon-192.png?v=20270101-brand-v1",
      badge: "/assets/icon/icon-192.png?v=20270101-brand-v1",
      tag: `spike-${String(record.id)}`,
      data: { url: destination, notificationId: String(record.id) },
    };

    let sent = 0;
    let removed = 0;
    await Promise.all(subscriptions.map(async (sub: Record<string, string>) => {
      try {
        await webpush.sendNotification({
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth },
        }, JSON.stringify(notification), { TTL: 60, urgency: "normal", contentEncoding: sub.content_encoding || "aes128gcm" });
        sent++;
        await adminFetch(`spike_push_subscriptions?id=eq.${encodeURIComponent(sub.id)}`, {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({ last_success_at: new Date().toISOString(), failure_count: 0 }),
        });
      } catch (error) {
        const status = Number((error as { statusCode?: number })?.statusCode || 0);
        if (status === 404 || status === 410) {
          removed++;
          await adminFetch(`spike_push_subscriptions?id=eq.${encodeURIComponent(sub.id)}`, { method: "DELETE" });
        } else {
          console.error("[SPIKE Web Push] Delivery failed", status || "unknown", error);
          await adminFetch(`spike_push_subscriptions?id=eq.${encodeURIComponent(sub.id)}`, {
            method: "PATCH",
            headers: { Prefer: "return=minimal" },
            body: JSON.stringify({ failure_count: 1 }),
          });
        }
      }
    }));
    return json({ ok: true, sent, removed });
  } catch (error) {
    console.error("[SPIKE Web Push] Dispatch failed", error);
    return json({ error: "push_dispatch_failed" }, 500);
  }
});
