import { createHmac, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";

const COOKIE = "mrm_admin_session";
const MAX_AGE = 8 * 60 * 60;

function sign(value) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET)
    .update(value)
    .digest("base64url");
}

function validSession(request) {
  const cookie = request.headers.get("cookie") || "";
  const match = cookie.match(/mrm_admin_session=([^;]+)/);
  if (!match || !process.env.ADMIN_SESSION_SECRET) return false;

  const parts = match[1].split(".");
  if (parts.length !== 2) return false;

  const [payload, signature] = parts;
  const expected = sign(payload);

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.exp > Date.now();
  } catch {
    return false;
  }
}

function reply(data, status = 200, cookie = "") {
  const headers = { "Content-Type": "application/json" };
  if (cookie) headers["Set-Cookie"] = cookie;
  return new Response(JSON.stringify(data), { status, headers });
}

export default async (request) => {
  try {
    if (request.method === "GET") {
      if (!validSession(request)) {
        return reply({ error: "অনুমতি নেই" }, 401);
      }
      const store = getStore("mrm-tv-data");
      const channels = await store.get("channels", { type: "json" });
      return reply({ channels: channels || null });
    }

    if (request.method !== "POST") {
      return reply({ error: "Method not allowed" }, 405);
    }

    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(request.url).origin) {
      return reply({ error: "Invalid origin" }, 403);
    }

    const raw = await request.text();
    if (raw.length > 100000) return reply({ error: "Request too large" }, 413);

    const body = JSON.parse(raw);

    if (body.action === "login") {
      const password = process.env.ADMIN_PASSWORD;
      const secret = process.env.ADMIN_SESSION_SECRET;

      if (!password || !secret) {
        return reply({ error: "Admin setup incomplete" }, 503);
      }

      const supplied = Buffer.from(String(body.password || ""));
      const expected = Buffer.from(password);

      if (
        supplied.length !== expected.length ||
        !timingSafeEqual(supplied, expected)
      ) {
        return reply({ error: "ভুল পাসওয়ার্ড" }, 401);
      }

      const payload = Buffer.from(JSON.stringify({
        exp: Date.now() + MAX_AGE * 1000
      })).toString("base64url");

      const token = payload + "." + sign(payload);
      return reply(
        { success: true },
        200,
        `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${MAX_AGE}`
      );
    }

    if (body.action === "logout") {
      return reply(
        { success: true },
        200,
        `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
      );
    }

    if (!validSession(request)) {
      return reply({ error: "অনুমতি নেই" }, 401);
    }

    if (body.action === "save-channels") {
      if (!Array.isArray(body.channels) || body.channels.length > 100) {
        return reply({ error: "Invalid channel list" }, 400);
      }

      if (body.channels.some(channel =>
        !channel || typeof channel !== "object" || Array.isArray(channel)
      )) {
        return reply({ error: "চ্যানেলের তথ্য সঠিক নয়" }, 400);
      }

      const channels = body.channels.map(channel => ({
        name: String(channel.name || "").trim().slice(0, 80),
        category: String(channel.category || "").trim().slice(0, 40),
        logo: String(channel.logo || "").trim().slice(0, 30),
        url: String(channel.url || "").trim().slice(0, 2000)
      }));

      if (channels.some(channel => !channel.name || !channel.category)) {
        return reply({ error: "চ্যানেলের তথ্য অসম্পূর্ণ" }, 400);
      }

      for (const channel of channels) {
        if (!channel.url) continue;

        try {
          const parsed = new URL(channel.url);
          if (!["https:", "http:"].includes(parsed.protocol)) {
            throw new Error("Invalid protocol");
          }
        } catch {
          return reply({ error: "চ্যানেলের লিংক সঠিক নয়" }, 400);
        }
      }

      const store = getStore("mrm-tv-data");
      await store.setJSON("channels", channels);

      return reply({ success: true });
    }

    return reply({ error: "Unknown action" }, 400);
  } catch {
    return reply({ error: "Server error" }, 500);
  }
};

export const config = {
  path: "/.netlify/functions/admin",
  rateLimit: {
    windowLimit: 10,
    windowSize: 60,
    aggregateBy: ["ip", "domain"]
  }
};
