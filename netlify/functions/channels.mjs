import { getStore } from "@netlify/blobs";

export default async () => {
  try {
    const store = getStore("mrm-tv-data");

    const [channels, ads] = await Promise.all([
      store.get("channels", { type: "json" }),
      store.get("ads", { type: "json" })
    ]);

    return new Response(JSON.stringify({
      channels: Array.isArray(channels) ? channels : null,
      ads: Array.isArray(ads)
        ? ads.filter(ad => ad && ad.enabled === true)
        : []
    }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      }
    });
  } catch {
    return new Response(JSON.stringify({
      error: "ডেটা লোড করা যায়নি"
    }), {
      status: 503,
      headers: { "Content-Type": "application/json" }
    });
  }
};
