// Vercel serverless function: emails contact-form messages to me through Resend.
// Settings (Vercel > Project > Settings > Environment Variables):
//   RESEND_API_KEY    your Resend API key
//   CONTACT_TO_EMAIL  the address messages go to (must be your Resend account email on the free plan)
// No personal info is stored in this file.

const LIMITS = { name: 100, email: 200, message: 5000 };

function clean(value, max) {
  return String(value ?? "").replace(/\r/g, "").trim().slice(0, max);
}

function setting(value) {
  return String(value ?? "").trim().replace(/^["']+|["']+$/g, "").trim();
}

function address(value) {
  const m = value.match(/<([^<>\s]+@[^<>\s]+)>/);
  return (m ? m[1] : value).replace(/\s/g, "");
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // Spam trap: real visitors never fill this hidden field. Pretend it worked.
  if (body.website) return res.status(200).json({ ok: true });

  const name = clean(body.name, LIMITS.name).replace(/\n/g, " ");
  const email = clean(body.email, LIMITS.email).replace(/\s/g, "");
  const message = clean(body.message, LIMITS.message);

  if (!name || !message) return res.status(400).json({ error: "Please add your name and a message." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Please enter a valid email so I can reply." });

  // Tidy pasted settings: stray spaces, line breaks, quotes, or "Name <address>".
  const apiKey = setting(process.env.RESEND_API_KEY);
  const to = address(setting(process.env.CONTACT_TO_EMAIL));
  if (!apiKey || !to) return res.status(500).json({ error: "The contact form isn't set up yet. Please try again later." });

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio contact form <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `From: ${name} <${email}>\n\n${message}\n\n(Sent from the contact form on your portfolio site. Hit Reply to answer.)`
      })
    });
    if (!r.ok) {
      const detail = await r.text();
      console.error("Resend error", r.status, detail);
      // Show only the status and Resend's error type (never its message, which can include the inbox address).
      let kind = "";
      try { kind = String(JSON.parse(detail).name || "").replace(/[^a-z_]/gi, "").slice(0, 40); } catch {}
      return res.status(502).json({ error: `Couldn't send right now (code ${r.status}${kind ? " " + kind : ""}). Please try again in a minute.` });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Contact form failed", err);
    return res.status(502).json({ error: "Couldn't send right now. Please try again in a minute." });
  }
};
