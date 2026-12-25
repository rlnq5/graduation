import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const shapes = new Set(["box", "cylinder", "cap", "envelope", "bouquet"]);
const wraps = new Set(["royal", "lavender", "pearl", "midnight", "plum"]);
const ribbons = new Set(["gold", "silver", "lavender"]);
const stickers = new Set(["star", "heart", "scroll", "sparkle"]);

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function digest(value: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const shape = String(payload.shape || "");
  const wrapColor = String(payload.color || "");
  const ribbonColor = String(payload.ribbon || "");
  const sticker = String(payload.sticker || "");
  const senderName = String(payload.sender_name || "").trim();
  const message = String(payload.message || "").trim();
  const visitorToken = String(payload.visitor_token || "");
  if (!shapes.has(shape) || !wraps.has(wrapColor) || !ribbons.has(ribbonColor) ||
      !stickers.has(sticker) || senderName.length < 1 || senderName.length > 60 ||
      message.length < 1 || message.length > 500 || visitorToken.length < 16 || visitorToken.length > 100) {
    return json({ ok: false, error: "invalid_input" }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const hashSecret = Deno.env.get("GIFT_HASH_SECRET");
  if (!supabaseUrl || !serviceKey || !hashSecret) {
    console.error("Missing required Supabase or gift hash secret configuration");
    return json({ ok: false, error: "server_not_configured" }, 500);
  }

  // Supabase's gateway supplies the forwarding header; only the HMAC is persisted.
  const ip = request.headers.get("cf-connecting-ip")
    || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (!ip) {
    console.error("Could not determine request IP for duplicate-gift protection");
    return json({ ok: false, error: "request_ip_unavailable" }, 503);
  }
  const [visitorHash, ipHash] = await Promise.all([
    digest(`visitor:${visitorToken}`, hashSecret),
    digest(`ip:${ip}`, hashSecret),
  ]);
  const serviceClient = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: giftId, error } = await serviceClient.rpc("submit_graduation_gift", {
    p_shape: shape,
    p_wrap_color: wrapColor,
    p_ribbon_color: ribbonColor,
    p_sticker: sticker,
    p_sender_name: senderName,
    p_message: message,
    p_visitor_hash: visitorHash,
    p_ip_hash: ipHash,
  });
  if (error) {
    if (error.code === "23505") return json({ ok: false, error: "already_submitted" }, 409);
    console.error("Gift insert failed:", error.message);
    return json({ ok: false, error: "gift_submission_failed" }, 500);
  }

  const webhook = Deno.env.get("NOTIFICATION_WEBHOOK_URL");
  if (webhook) {
    try {
      const response = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "You received a new custom gift! 🎁💜" }),
      });
      if (!response.ok) console.error("Notification webhook returned status", response.status);
    } catch (notificationError) {
      console.error("Notification webhook failed:", notificationError);
    }
  }

  return json({ ok: true, gift_id: giftId }, 201);
});
