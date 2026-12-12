import nodemailer from 'nodemailer';

let transporter;
function getTransport() {
  if (transporter !== undefined) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  const port = Number(SMTP_PORT || 465);
  transporter =
    SMTP_HOST && SMTP_USER && SMTP_PASS
      ? nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } })
      : null;
  return transporter;
}

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function sendInquiryMail(inq, settings) {
  const t = getTransport();
  if (!t) {
    console.warn('SMTP not configured - inquiry saved but email not sent');
    return;
  }
  const to = process.env.MAIL_TO || settings?.email;
  const rows = [
    ['Name', inq.name],
    ['Phone', inq.phone],
    ['Email', inq.email || '-'],
    ['Product', inq.productName || 'General inquiry'],
    ['Message', inq.message || '-'],
  ];
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px">
    <h2 style="color:#0b2a6f;margin:0 0 12px">New inquiry - SS COMPUTER</h2>
    <table style="border-collapse:collapse;width:100%">${rows
      .map(([k, v]) => `<tr><td style="padding:8px;border:1px solid #dce6f5;background:#f3f8ff;width:110px"><b>${k}</b></td><td style="padding:8px;border:1px solid #dce6f5">${esc(v)}</td></tr>`)
      .join('')}</table></div>`;
  await t.sendMail({
    from: `"SS COMPUTER Website" <${process.env.SMTP_USER}>`,
    to,
    replyTo: inq.email || undefined,
    subject: `New inquiry: ${inq.productName || 'General'} - ${inq.name}`,
    html,
  });
}
