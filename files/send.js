const nodemailer = require("nodemailer");

// Vercel serverless function — exported as default handler
module.exports = async function handler(req, res) {
  // ── CORS headers (needed for serverless) ───────────────────
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight
  if (req.method === "OPTIONS") return res.status(200).end();

  // Only allow POST
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const { to, toEmail, from, mood, message } = req.body;

  // ── Validation ─────────────────────────────────────────────
  if (!to || !toEmail || !from || !message) {
    return res.status(400).json({
      ok: false,
      error: "Please fill in all fields: recipient name, recipient email, your name, and message.",
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(toEmail)) {
    return res.status(400).json({ ok: false, error: "That doesn't look like a valid email address." });
  }

  if (message.trim().split(/\s+/).length < 3) {
    return res.status(400).json({ ok: false, error: "Your letter is a little short — write more from the heart!" });
  }

  // ── Gmail transporter ──────────────────────────────────────
  // Credentials come from Vercel Environment Variables (never hardcoded)
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_PASS,
    },
  });

  // ── HTML email ─────────────────────────────────────────────
  const moodLine = mood
    ? `<p style="color:#8b5e3c;font-style:italic;margin:0 0 24px;">${escapeHtml(mood)}</p>`
    : "";

  const htmlBody = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5e6cc;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5e6cc;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <tr>
          <td style="background:linear-gradient(180deg,#e8cfa4,#dfc090);height:54px;
                     border-radius:8px 8px 0 0;text-align:center;font-size:30px;
                     line-height:54px;">💌</td>
        </tr>

        <tr>
          <td style="background:#fdf6ec;padding:48px 56px 56px;
                     border-radius:0 0 12px 12px;
                     box-shadow:0 8px 40px rgba(74,46,26,0.15);">

            <p style="font-size:1.25rem;color:#4a2e1a;margin:0 0 20px;font-style:italic;">
              Dear <strong>${escapeHtml(to)}</strong>,
            </p>

            ${moodLine}

            <div style="font-size:1rem;line-height:1.9;color:#2c1a0e;
                        white-space:pre-wrap;margin-bottom:36px;">
${escapeHtml(message.trim())}
            </div>

            <p style="font-size:1rem;color:#4a2e1a;font-style:italic;margin:0;">
              With love,<br>
              <strong style="font-size:1.1rem;">${escapeHtml(from)}</strong>
            </p>

          </td>
        </tr>

        <tr>
          <td style="text-align:center;padding:20px 0 0;
                     color:#8b5e3c;font-size:0.75rem;font-style:italic;">
            Sent with warmth using the Letter Writer ✦
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const textBody = `Dear ${to},\n\n${mood ? mood + "\n\n" : ""}${message.trim()}\n\nWith love,\n${from}`;

  // ── Send ───────────────────────────────────────────────────
  try {
    await transporter.sendMail({
      from: `"${from} via Letter Writer" <${process.env.GMAIL_USER}>`,
      to: toEmail,
      subject: `A letter for you, ${to} 💌`,
      text: textBody,
      html: htmlBody,
    });

    console.log(`✉️  Letter sent → ${toEmail}`);
    return res.status(200).json({ ok: true, message: `Letter delivered to ${toEmail}! 💌` });

  } catch (err) {
    console.error("Nodemailer error:", err.message);
    return res.status(500).json({
      ok: false,
      error: "Failed to send. Check that GMAIL_USER and GMAIL_PASS are set in Vercel → Settings → Environment Variables.",
    });
  }
};

// ── Helpers ────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
