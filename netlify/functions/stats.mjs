import { getStore } from "@netlify/blobs";

function dhakaDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const get = type => parts.find(p => p.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export default async (request) => {
  try {
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405 });
    }

    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(request.url).origin) {
      return new Response("Invalid origin", { status: 403 });
    }

    const body = await request.json();
    const store = getStore("mrm-tv-data");

    const stats = await store.get("stats", { type: "json" }) || {
      visitors: 0,
      adClicks: {}
    };

    stats.adClicks = stats.adClicks || {};
    stats.daily = stats.daily || {};

    const today = dhakaDate();

    if (!stats.daily[today]) {
      stats.daily[today] = {
        visitors: 0,
        adClicks: {}
      };
    }

    const daily = stats.daily[today];
    daily.adClicks = daily.adClicks || {};

    if (body.event === "visit") {
      stats.visitors = (Number(stats.visitors) || 0) + 1;
      daily.visitors = (Number(daily.visitors) || 0) + 1;

    } else if (body.event === "click" && typeof body.adId === "string") {
      const ads = await store.get("ads", { type: "json" }) || [];
      const ad = ads.find(item =>
        item && item.id === body.adId && item.enabled === true
      );

      if (!ad) {
        return new Response("Invalid ad", { status: 400 });
      }

      stats.adClicks[body.adId] =
        (Number(stats.adClicks[body.adId]) || 0) + 1;

      daily.adClicks[body.adId] =
        (Number(daily.adClicks[body.adId]) || 0) + 1;

    } else {
      return new Response("Invalid event", { status: 400 });
    }

    await store.setJSON("stats", stats);

    return new Response(JSON.stringify({ success: true }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch {
    return new Response("Server error", { status: 500 });
  }
};

export const config = {
  path: "/.netlify/functions/stats",
  rateLimit: {
    windowLimit: 60,
    windowSize: 60,
    aggregateBy: ["ip", "domain"]
  }
};
