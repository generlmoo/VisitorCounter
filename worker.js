export default {
  async fetch(req, env) {
    const ip = req.headers.get("CF-Connecting-IP") || "unknown";
    const today = new Date().toISOString().slice(0, 10);
    const key = `${today}:${ip}`;

    const seen = await env.VISITOR_KV.get(key);

    if (!seen) {
      await env.VISITOR_KV.put(key, "1", { expirationTtl: 86400 }); // 24h
      const count = parseInt((await env.VISITOR_KV.get("count")) || "0", 10);
      await env.VISITOR_KV.put("count", String(count + 1));
    }

    return new Response(
      JSON.stringify({ visitors: (await env.VISITOR_KV.get("count")) || "0" }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );
  }
};
