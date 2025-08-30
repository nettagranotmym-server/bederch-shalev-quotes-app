// netlify/functions/wix-webhook.js
export default async (req, context) => {
  // טיפולי CORS (Wix מטמיע את האתר באיפהריים, אז חשוב גם ל-OPTIONS)
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",       // אפשר לצמצם לדומיין שלך ב-Wix
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();

    // הוציאי את ה-Webhook האמיתי למשתנה סביבה במקום בקוד לקוח
    const WIX_WEBHOOK_URL = process.env.WIX_WEBHOOK_URL;
    if (!WIX_WEBHOOK_URL) {
      throw new Error("Missing WIX_WEBHOOK_URL env var");
    }

    const wixResp = await fetch(WIX_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const text = await wixResp.text(); // לעתים Wix מחזיר ריק, אז לא נניח JSON

    return new Response(
      JSON.stringify({ ok: wixResp.ok, status: wixResp.status, text }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*", // או הדומיין שלך
        },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  }
};
