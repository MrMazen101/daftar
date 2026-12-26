"use strict";

// من هنا يبدأ منطق الحسابات. كل مبلغ بنخزّنه بالقروش عشان نتفادى أخطاء الكسور.
// دي بيانات مطبعة افتراضية في ديسمبر ٢٠٢٦، ومفيش أي تحويل فلوس حقيقي.
function initialData() {
  return {
    invoices: [
      { id: 1042, client: "Nile Studio", total: 500000, payments: [200000], original: 1 },
      { id: 1041, client: "Atlas Café", total: 600000, payments: [600000], original: 1 }
    ],
    costs: [
      { item: "Delivery", type: "Courier", value: 70000 },
      { item: "Ink cartridges", type: "Supplies", value: 180000 }
    ]
  };
}

// بنقبل رقم موجب لحد خانتين عشريتين، وبنحوّل الأرقام العربية للإنجليزية.
function parseAmount(input) {
  const s = String(input).trim().replace(/[٠-٩]/g, n => "٠١٢٣٤٥٦٧٨٩".indexOf(n)).replace("٫", ".");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(s)) return 0;
  const [pounds, fraction = ""] = s.split(".");
  return Number(pounds) * 100 + Number(fraction.padEnd(2, "0"));
}

function money(piastres) {
  return "EGP " + (piastres / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });
}

// مجموع الدفعات الفعلية لعميل واحد.
function paid(invoice) {
  return invoice.payments.reduce((sum, payment) => sum + payment, 0);
}

// المتبقي على العميل = قيمة الفاتورة ناقص اللي دفعه.
function due(invoice) {
  return invoice.total - paid(invoice);
}

function statusOf(invoice) {
  if (due(invoice) === 0) return "Paid";
  if (paid(invoice) === 0) return "Unpaid";
  return "Partial";
}

// بنحسب الأرقام من الحركات في كل مرة. إنشاء فاتورة لوحده ما بيزوّدش التحصيل.
function totals(data) {
  const collected = data.invoices.reduce((sum, inv) => sum + paid(inv), 0);
  const owed = data.invoices.reduce((sum, inv) => sum + due(inv), 0);
  const expenses = data.costs.reduce((sum, cost) => sum + cost.value, 0);
  return { collected, owed, expenses, net: collected - expenses };
}

// بنتحقق قبل الحفظ. لو المبلغ غلط ما بنغيّرش أي بيانات.
function checkPayment(invoice, amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return "Enter a positive amount with up to two decimal places.";
  if (amount > due(invoice)) {
    return "Over by " + money(amount - due(invoice)) + ". The balance is " + money(due(invoice)) + ".";
  }
  return "";
}

function recordPayment(invoice, amount) {
  const error = checkPayment(invoice, amount);
  if (error) return false;
  invoice.payments.push(amount);
  return true;
}

// التراجع مسموح للدفعات المضافة أثناء التجربة. دفعات البداية محمية.
function undoPayment(invoice) {
  if (invoice.payments.length <= invoice.original) return false;
  invoice.payments.pop();
  return true;
}

// Node runs the same calculations as the browser without needing a DOM.
if (typeof module !== "undefined") {
  module.exports = {
    initialData, parseAmount, money, paid, due, statusOf, totals,
    checkPayment, recordPayment, undoPayment
  };
}
