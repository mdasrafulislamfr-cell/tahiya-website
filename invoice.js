import { BRAND } from "./contact";
import { formatBDT } from "../data/products";

/**
 * Build an HTML invoice and open it in a new window for printing / saving as PDF.
 * Works fully client-side (no backend).
 */
export function openInvoice(order) {
  const css = `
    *{box-sizing:border-box;}
    body{font-family:'Nunito','Helvetica Neue',Arial,sans-serif;color:#2b2540;margin:0;background:#fff;}
    .wrap{max-width:780px;margin:0 auto;padding:32px;}
    h1,h2,h3,h4{font-family:'Fredoka','Nunito',sans-serif;margin:0;}
    h1{font-size:26px;color:#7e69ab;}
    .row{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;}
    .brand{display:flex;align-items:center;gap:14px;}
    .brand img{height:64px;width:64px;border-radius:50%;}
    .badge{display:inline-block;padding:4px 12px;border-radius:999px;background:#FFF1DC;color:#d98f26;font-weight:700;font-size:12px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px;}
    .muted{color:#666;font-size:13px;}
    .card{border:2px solid #ece6ff;border-radius:18px;padding:18px;margin-top:18px;}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
    .label{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#888;margin-bottom:2px;}
    .val{font-weight:700;font-size:14px;}
    table{width:100%;border-collapse:collapse;margin-top:18px;}
    th{text-align:left;padding:10px 12px;background:#f5f1ff;font-size:12px;color:#7e69ab;text-transform:uppercase;letter-spacing:.06em;}
    th:nth-child(2),th:nth-child(3),th:nth-child(4){text-align:right;}
    td{padding:12px;border-bottom:1px solid #efeaff;font-size:14px;vertical-align:top;}
    td:nth-child(2),td:nth-child(3),td:nth-child(4){text-align:right;}
    tfoot td{border:none;font-weight:700;}
    .total td{font-size:18px;color:#7e69ab;border-top:2px solid #7e69ab;padding-top:14px;}
    .cod{display:inline-flex;align-items:center;gap:8px;background:#E7F8EF;color:#0E8A53;font-weight:700;padding:8px 14px;border-radius:999px;font-size:13px;}
    .foot{margin-top:30px;text-align:center;color:#777;font-size:12px;border-top:1px dashed #ddd;padding-top:18px;}
    .btns{margin-top:24px;display:flex;gap:10px;justify-content:center;}
    .btn{appearance:none;border:none;cursor:pointer;font-family:'Fredoka','Nunito',sans-serif;font-weight:700;padding:12px 22px;border-radius:999px;font-size:14px;}
    .btn.primary{background:#9b87f5;color:#fff;}
    .btn.ghost{background:#f3eeff;color:#7e69ab;}
    @media print{
      .btns{display:none;}
      .wrap{padding:16px;}
    }
  `;

  const itemsRows = order.items
    .map(
      (i) => `
      <tr>
        <td><div class="val">${escape(i.name)}</div></td>
        <td>৳ ${formatBDT(i.price)}</td>
        <td>${i.qty}</td>
        <td>৳ ${formatBDT(i.qty * i.price)}</td>
      </tr>`
    )
    .join("");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Invoice ${order.orderId} — Tahiya KidoMart</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>${css}</style>
</head>
<body>
  <div class="wrap">
    <div class="row">
      <div class="brand">
        <img src="${BRAND.logo}" alt="Tahiya KidoMart" />
        <div>
          <h1>Tahiya KidoMart</h1>
          <div class="muted">Learning Through Play · ${escape(BRAND.serviceArea)}</div>
        </div>
      </div>
      <div style="text-align:right;">
        <div class="badge">Order Invoice</div>
        <div class="val">${order.orderId}</div>
        <div class="muted">${escape(order.placedAt)}</div>
      </div>
    </div>

    <div class="card">
      <div class="grid">
        <div>
          <div class="label">Customer</div>
          <div class="val">${escape(order.customer.name)}</div>
          <div class="muted">${escape(order.customer.phone)}</div>
        </div>
        <div>
          <div class="label">Delivery Address</div>
          <div class="val">${escape(order.customer.address)}</div>
          <div class="muted">${escape(order.areaLabel)}</div>
        </div>
        ${order.customer.note ? `<div style="grid-column:1/-1;"><div class="label">Note</div><div class="val">${escape(order.customer.note)}</div></div>` : ""}
        <div style="grid-column:1/-1;">
          <div class="label">Payment Method</div>
          <span class="cod">💵 Cash on Delivery</span>
        </div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th>Price</th>
          <th>Qty</th>
          <th>Subtotal</th>
        </tr>
      </thead>
      <tbody>${itemsRows}</tbody>
      <tfoot>
        <tr><td colspan="3">Subtotal</td><td>৳ ${formatBDT(order.subtotal)}</td></tr>
        <tr><td colspan="3">Delivery (${escape(order.areaLabel)})</td><td>৳ ${formatBDT(order.delivery)}</td></tr>
        <tr class="total"><td colspan="3">Grand Total (COD)</td><td>৳ ${formatBDT(order.total)}</td></tr>
      </tfoot>
    </table>

    <div class="foot">
      Thank you for shopping with Tahiya KidoMart!<br/>
      Need help? WhatsApp ${BRAND.phone} · ${escape(BRAND.email)}
    </div>

    <div class="btns">
      <button class="btn primary" onclick="window.print()">Print / Save as PDF</button>
      <button class="btn ghost" onclick="window.close()">Close</button>
    </div>
  </div>
  <script>setTimeout(()=>{ try { window.focus(); } catch(e){} }, 300);</script>
</body>
</html>`;

  const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=900");
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
  return w;
}

function escape(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function generateOrderId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const r = Math.floor(1000 + Math.random() * 9000);
  return `TKM-${y}${m}${d}-${r}`;
}
