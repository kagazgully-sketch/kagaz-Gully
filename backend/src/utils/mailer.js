import nodemailer from 'nodemailer';

function createTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 10000,
  });
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function sendOrderPdfEmail(order, downloadItems) {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('[Mailer] SMTP_USER or SMTP_PASS not set. Skipping email.');
    return { sent: false, error: 'SMTP_USER/SMTP_PASS not configured' };
  }

  const from =
    process.env.SMTP_FROM || `Kagaz Gully <${process.env.SMTP_USER}>`;
  const appUrl = (
    process.env.CLIENT_URL?.split(',')[0] || 'http://localhost:3000'
  ).trim();

  const itemsHtml = downloadItems
    .map((item) => {
      const downloadHref = item.hasPdf
        ? `${appUrl}/api/orders/download/${order.downloadToken}/${item.productId}`
        : '';
      return `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #f0e4df;">
            <strong style="color:#520a38;font-size:15px;">${escapeHtml(item.title)}</strong>
            <div style="color:#754261;font-size:12px;margin-top:2px;">Qty: ${item.quantity} &bull; ₹${item.price}</div>
          </td>
          <td style="padding:12px 0;border-bottom:1px solid #f0e4df;text-align:right;">
            ${
              downloadHref
                ? `<a href="${downloadHref}" style="display:inline-block;background:#e11d1d;color:#ffffff;text-decoration:none;font-weight:700;font-size:13px;padding:8px 16px;border-radius:999px;">Download PDF</a>`
                : `<span style="color:#754261;font-size:12px;">PDF processing</span>`
            }
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `
    <div style="font-family:Nunito,Arial,sans-serif;background:#efe7e4;padding:24px;">
      <div style="max-width:560px;margin:0 auto;background:#fffbf8;border-radius:20px;padding:28px;border:1px solid #ebd9d2;">
        <h1 style="margin:0 0 8px;color:#520a38;font-size:22px;">Thank you, ${escapeHtml(order.customerName)}!</h1>
        <p style="margin:0 0 18px;color:#754261;font-size:14px;line-height:1.5;">
          Your payment of <strong>₹${order.totalAmount}</strong> for Order <strong>${escapeHtml(order.orderNumber)}</strong> is confirmed.
          Your printable activity packs are ready to download below:
        </p>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          ${itemsHtml}
        </table>
        <p style="margin:0;color:#754261;font-size:12px;line-height:1.5;">
          These secure download links remain active for 7 days. Happy crafting!<br/>
          &mdash; Team Kagaz Gully
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from,
      to: order.customerEmail,
      subject: `Your Kagaz Gully Activity Packs (${order.orderNumber})`,
      html,
    });
    return { sent: true, error: '' };
  } catch (err) {
    console.error('[Mailer] Failed to send order email:', err.message);
    return { sent: false, error: err.message };
  }
}

export async function sendLoginOtpEmail(email, otp) {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('[Mailer] SMTP_USER or SMTP_PASS not set. OTP email skipped.');
    return { sent: false, error: 'SMTP not configured on server' };
  }

  const from =
    process.env.SMTP_FROM || `Kagaz Gully <${process.env.SMTP_USER}>`;

  const html = `
    <div style="font-family:Nunito,Arial,sans-serif;background:#efe7e4;padding:24px;">
      <div style="max-width:460px;margin:0 auto;background:#fffbf8;border-radius:20px;padding:28px;border:1px solid #ebd9d2;text-align:center;">
        <h1 style="margin:0 0 8px;color:#520a38;font-size:22px;">Your Kagaz Gully Login Code</h1>
        <p style="margin:0 0 20px;color:#754261;font-size:14px;line-height:1.5;">
          Enter this 6-digit code to access your purchased activity packs and downloads:
        </p>
        <div style="display:inline-block;background:#f7e3de;color:#520a38;font-size:28px;font-weight:800;letter-spacing:8px;padding:12px 24px;border-radius:14px;margin-bottom:20px;">
          ${escapeHtml(otp)}
        </div>
        <p style="margin:0;color:#754261;font-size:12px;line-height:1.5;">
          This code expires in 10 minutes. Never share it with anyone.<br/>
          &mdash; Team Kagaz Gully
        </p>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject: `${otp} is your Kagaz Gully login code`,
      html,
    });
    return { sent: true, error: '' };
  } catch (err) {
    console.error('[Mailer] Failed to send OTP email:', err.message);
    return { sent: false, error: err.message };
  }
}
