import nodemailer from "nodemailer";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" }
  });

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));

export async function onRequestPost(context) {
  const { request, env, clientIp } = context;

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json" }, 400);
  }

  const name = String(body.name || "").trim().slice(0, 80);
  const email = String(body.email || "").trim().slice(0, 160);
  const message = String(body.message || "").trim().slice(0, 4000);

  // Honeypot: bots fill the hidden field, humans never see it.
  if (body._honey) return json({ ok: true });

  if (!name || !email || !message) {
    return json({ ok: false, error: "missing_fields" }, 400);
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ ok: false, error: "invalid_email" }, 400);
  }

  if (!env.SMTP_USER || !env.SMTP_PASS) {
    console.error("SMTP_USER / SMTP_PASS are not configured");
    return json({ ok: false, error: "mail_not_configured" }, 500);
  }

  const smtpPort = Number(env.SMTP_PORT || 465);

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST || "smtp.qq.com",
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000
  });

  try {
    await transporter.sendMail({
      from: `"XLJ 留言板" <${env.SMTP_USER}>`,
      to: env.MAIL_TO || env.SMTP_USER,
      replyTo: email,
      subject: "XLJ 工作室留言板新留言",
      text: [
        "姓名：" + name,
        "邮箱：" + email,
        "IP：" + (clientIp || "-"),
        "",
        message
      ].join("\n"),
      html: [
        "<p><b>姓名：</b>" + escapeHtml(name) + "</p>",
        "<p><b>邮箱：</b>" + escapeHtml(email) + "</p>",
        "<p><b>IP：</b>" + escapeHtml(clientIp || "-") + "</p>",
        "<p>" + escapeHtml(message).replace(/\n/g, "<br>") + "</p>"
      ].join("")
    });
  } catch (error) {
    console.error("sendMail failed", error);
    return json({ ok: false, error: "send_failed" }, 502);
  }

  return json({ ok: true });
}
