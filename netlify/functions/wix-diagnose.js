// netlify/functions/wix-diagnose.js
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

exports.handler = async function(event, context) {
  const result = { httpbin: null, wix: null, errors: [] };

  try {
    const r = await fetch("https://httpbin.org/status/200", { method: "GET" });
    result.httpbin = { ok: r.ok, status: r.status };
  } catch (e) {
    result.errors.push({ stage: "httpbin", message: e.message });
  }

  try {
    const wixUrl = process.env.WIX_WEBHOOK_URL;
    if (!wixUrl) {
      result.wix = { ok: false, reason: "WIX_WEBHOOK_URL missing" };
    } else {
      const r = await fetch(wixUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: "Diag",
          lastName: "Check",
          email: "diag@example.com",
          phone: "000",
          optin: true,
          timestamp: new Date().toISOString(),
          source: "wix-diagnose"
        })
      });
      const text = await r.text();
      result.wix = { ok: r.ok, status: r.status, length: text.length };
    }
  } catch (e) {
    result.errors.push({ stage: "wix", message: e.message });
  }

  return {
    statusCode: 200,
    headers: { "Access-Control-Allow-Origin": "*" },
    body: JSON.stringify(result, null, 2)
  };
};
