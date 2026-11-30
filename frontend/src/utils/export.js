// CSV + printable-report export (the print dialog gives a PDF with full Arabic/RTL support)
const esc = (v) => {
  const s = v == null ? '' : String(v);
  // Neutralise spreadsheet formula injection (=, +, -, @ at the start of a text cell).
  // Real numbers (e.g. -10) are left untouched so amounts stay numeric.
  const safe = typeof v !== 'number' && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCSV = (transactions, accountsById = {}) => {
  const header = ['Date', 'Type', 'Category', 'Description', 'Amount', 'Account', 'Tags', 'Notes'];
  const rows = transactions.map((t) => [
    String(t.date).slice(0, 10),
    t.type,
    t.category,
    t.description || '',
    t.type === 'expense' ? -Math.abs(t.amount) : t.amount,
    accountsById[t.account]?.name || '',
    (t.tags || []).join(' '),
    t.notes || '',
  ]);
  return [header, ...rows].map((r) => r.map(esc).join(',')).join('\r\n');
};

export const downloadCSV = (transactions, accountsById, filename = 'monevo-transactions.csv') => {
  // BOM so Excel opens Arabic text correctly
  const blob = new Blob(['﻿' + toCSV(transactions, accountsById)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const html = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const printReport = ({ transactions, formatCurrency, formatDate, title, dir = 'ltr', lang = 'en', labels }) => {
  const income = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const rows = transactions.map((t) => `
    <tr>
      <td>${html(formatDate(t.date))}</td><td>${html(t.category)}</td><td>${html(t.description || '')}${t.tags?.length ? ` <small>#${html(t.tags.join(' #'))}</small>` : ''}</td>
      <td class="amt ${t.type}">${t.type === 'income' ? '+' : '−'}${html(formatCurrency(t.amount))}</td>
    </tr>`).join('');
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><title>${html(title)}</title>
<style>
body{font-family:system-ui,'Segoe UI',Tahoma,sans-serif;color:#1b1038;margin:32px}
h1{margin:0 0 4px;color:#5f27c2}p.sub{margin:0 0 20px;color:#7a6bb0;font-size:13px}
.sum{display:flex;gap:16px;margin-bottom:20px}.sum div{flex:1;border:1px solid #e6dffa;border-radius:12px;padding:12px}
.sum b{display:block;font-size:18px;margin-top:4px}
table{width:100%;border-collapse:collapse;font-size:13px}th,td{padding:8px 10px;border-bottom:1px solid #eee;text-align:start}
th{background:#f6f2ff;color:#5f27c2}.amt{white-space:nowrap;font-weight:600}.income{color:#059669}.expense{color:#dc2626}small{color:#7a6bb0}
@media print{body{margin:12px}}
</style></head><body>
<h1>Monevo</h1><p class="sub">${html(title)} · ${new Date().toLocaleDateString(lang)}</p>
<div class="sum"><div>${html(labels.income)}<b class="income">${html(formatCurrency(income))}</b></div><div>${html(labels.expense)}<b class="expense">${html(formatCurrency(expense))}</b></div><div>${html(labels.balance)}<b>${html(formatCurrency(income - expense))}</b></div></div>
<table><thead><tr><th>${html(labels.date)}</th><th>${html(labels.category)}</th><th>${html(labels.description)}</th><th>${html(labels.amount)}</th></tr></thead><tbody>${rows}</tbody></table>
<script>window.onload=function(){setTimeout(function(){window.print()},300)}</script></body></html>`);
  w.document.close();
  return true;
};

// Resize an image file client-side → small JPEG data URL (keeps receipts light)
export const imageToDataUrl = (file, maxSize = 1000, quality = 0.7) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Invalid image')); };
    img.src = url;
  });
