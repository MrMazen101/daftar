"use strict";

// بيانات التجربة بتعيش طول ما الصفحة مفتوحة. مفيش حسابات أو اتصال بسيرفر.
let data = initialData();
const screenBox = document.getElementById("screen");
const field = id => document.getElementById(id);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

// Screen transitions start at the top and return keyboard focus to the new view.
function show(html) {
  screenBox.innerHTML = html;
  screenBox.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// أسماء العملاء والمشتريات بتظهر كنص عادي حتى لو فيها علامات HTML.
function safe(value) {
  const span = document.createElement("span");
  span.textContent = value;
  return span.innerHTML;
}

function action(label, handler, cls = "primary") {
  return `<button type="button" class="${cls}" onclick="${handler}">${label}</button>`;
}

function back(handler = "home()", label = "Overview") {
  return action("Back to " + label, handler, "quiet back");
}

function note(text) {
  return text ? `<p class="success" role="status">${text}</p>` : "";
}

function chip(inv) {
  const status = statusOf(inv);
  return `<span class="status ${status}">${status}</span>`;
}

function clientRow(inv, index) {
  const initials = inv.client.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join("");
  return `<button class="client" onclick="invoice(${index})">
    <span aria-hidden="true" class="avatar ${statusOf(inv)}">${safe(initials.toUpperCase())}</span>
    <span class="grow">${safe(inv.client)}<small>#${inv.id}</small></span>
    <span class="right">${money(due(inv))}<br>${chip(inv)}</span>
    ${icon("ReceiptText")}
  </button>`;
}

// كل الملخصات بتتحسب من نفس الحركات بعد الحفظ أو التراجع.
function home(message = "") {
  const t = totals(data);
  show(`${note(message)}<div class="dashboard">
    <section>
      <div class="hero cash-summary">
        <div class="pair"><h1>Net cash flow</h1><span class="month">DEC 2026</span></div>
        <div class="cash"><span>EGP</span> ${money(t.net).slice(4)}</div>
        <div class="metrics">
          <div><small>${icon("ArrowDownLeft")} Collected</small><b>${money(t.collected)}</b></div>
          <div><small>${icon("ArrowUpRight")} Expenses</small><b>${money(t.expenses)}</b></div>
        </div>
      </div>
      <div class="tools">
        ${action(icon("Plus") + "Add expense", "expenseForm()")}
        ${action(icon("History") + "Expense log", "expenseLog()", "")}
      </div>
    </section>
    <section>
      <div class="pair title">
        <h2>Invoices</h2>
        ${action(icon("Plus") + "New invoice", "invoiceForm()", "quiet")}
      </div>
      <div class="pair owed"><span>${icon("Wallet")} Still owed</span><b>${money(t.owed)}</b></div>
      ${data.invoices.map(clientRow).join("")}
      <small>Each amount shows what the client still owes.</small>
    </section>
  </div>
  ${breakdown(t)}`);
}

// ملخص للمصروفات حسب التصنيف، بيتغيّر لما نضيف أو نحذف مصروف.
function breakdown(t) {
  const groups = new Map();
  for (const cost of data.costs) {
    groups.set(cost.type, (groups.get(cost.type) || 0) + cost.value);
  }
  const sorted = [...groups].sort((a, b) => b[1] - a[1]);
  const rows = sorted.map(([name, cost], i) => {
    const share = 100 * cost / t.expenses;
    return `<div class="expense-row">
      <span><i class="color-${i}"></i>${safe(name)}</span>
      <b>${money(cost)}</b><small>${Math.round(share)}%</small>
    </div>`;
  });
  const bar = sorted.map(([, value], i) =>
    `<span class="color-${i}" style="width:${100 * value / t.expenses}%"></span>`
  ).join("");
  return `<section class="breakdown">
    <div class="pair"><h2>Expense breakdown</h2><b>${money(t.expenses)}</b></div>
    ${bar ? `<div class="parts" aria-hidden="true">${bar}</div>${rows.join("")}`
      : "<p>No expenses recorded this month.</p>"}
  </section>`;
}

// Paid invoices can't accept another receipt. Only receipts added in this session can be undone.
function invoice(i, message = "") {
  const inv = data.invoices[i];
  const rows = inv.payments.map((amount, j) => `
    <div class="pair">
      <span>${icon("Banknote")} ${j < inv.original ? "Opening payment" : "Payment " + (j + 1)}</span>
      <b>${money(amount)}</b>
    </div>`).reverse().join("");
  show(`${back()} ${note(message)}
    <div class="pair title"><h1 dir="auto">${safe(inv.client)}</h1><small>Invoice #${inv.id}</small></div>
    <div class="hero">
      <div class="pair"><small>Amount due</small>${chip(inv)}</div>
      <div class="cash">${money(due(inv))}</div>
      <progress value="${paid(inv)}" max="${inv.total}" aria-label="Paid share"></progress>
      <div class="pair"><strong>Paid ${money(paid(inv))}</strong><span>Total ${money(inv.total)}</span></div>
    </div>
    <h2>Payment history</h2>
    <div class="panel entries">${rows || "<p>No payments yet.</p>"}</div>
    ${due(inv) > 0 ? action(icon("Plus") + "Record payment", "paymentForm(" + i + ")")
      : '<p class="success">Paid in full. No further payment is needed.</p>'}
    ${inv.payments.length > inv.original ? action("Undo last payment", "confirmUndo(" + i + ")", "danger") : ""}`);
}

function amountBox(example = "") {
  return `<label>Amount (EGP)
    <input id="amount" inputmode="decimal" placeholder="e.g. 1000" value="${example}"
      maxlength="12" aria-describedby="feedback" required>
  </label>`;
}

function formButtons(saveText, cancel) {
  return `<p id="feedback" role="status"></p>
    <div class="tools">
      <button id="save" class="primary" type="submit" disabled>${saveText}</button>
      ${action("Cancel", cancel, "")}
    </div>`;
}

// Read the form again on submit, even if the previous preview was valid.
function bindForm(check, save) {
  const form = screenBox.querySelector("form");
  function preview() {
    const amount = parseAmount(field("amount").value);
    const { error, message } = check(amount);
    const box = field("feedback");
    box.textContent = error || message || "";
    box.className = error ? "warning" : "success";
    field("save").disabled = Boolean(error || !amount);
    return field("save").disabled ? 0 : amount;
  }
  form.oninput = preview;
  form.onsubmit = event => {
    event.preventDefault();
    const amount = preview();
    if (amount) save(amount);
  };
  preview();
}

function paymentForm(i) {
  const inv = data.invoices[i];
  show(`${back("invoice(" + i + ")", "Invoice #" + inv.id)}
    <h1>Record payment</h1>
    <p class="sub">${safe(inv.client)} · Balance ${money(due(inv))}</p>
    <form class="panel">
      ${amountBox()}
      <div class="tools options">
        ${action("1,000", "pick(1000)", "tiny")}
        ${action("4,000", "pick(4000)", "tiny")}
        ${action("Full balance", "pick(" + due(inv) / 100 + ")", "tiny")}
      </div>
      ${formButtons("Save payment", "invoice(" + i + ")")}
    </form>`);
  bindForm(amount => {
    if (!field("amount").value) return {};
    return {
      error: checkPayment(inv, amount),
      message: "Due after saving · " + money(due(inv) - amount)
    };
  }, amount => {
    if (recordPayment(inv, amount)) invoice(i, "Payment saved. Balance updated.");
  });
  field("amount").focus();
}

function pick(amount) {
  field("amount").value = amount;
  field("amount").dispatchEvent(new Event("input", { bubbles: true }));
}

function confirmUndo(i) {
  const inv = data.invoices[i];
  const last = inv.payments.at(-1);
  show(`<h1>Undo last payment?</h1>
    <section class="panel">
      <b>${safe(inv.client)} · Invoice #${inv.id}</b>
      <p>Remove the payment of ${money(last)}? The balance will return to ${money(due(inv) + last)}.</p>
      <div class="tools">
        ${action("Keep payment", "invoice(" + i + ")")}
        ${action("Undo payment", "undo(" + i + ")", "danger")}
      </div>
    </section>`);
}

function undo(i) {
  if (undoPayment(data.invoices[i])) invoice(i, "Last payment removed.");
}

function validateEntry(name, amount) {
  if (!field(name).value.trim()) return "Enter " + (name === "client" ? "a client name." : "an item name.");
  if (!amount) return "Enter a positive amount with up to two decimal places.";
  return "";
}

// المصروف بيقلل صافي التدفق النقدي من غير ما يغيّر رصيد العميل.
function expenseForm(cancel = "home()") {
  show(`${back(cancel, cancel === "home()" ? "Overview" : "Expense log")}<h1>New expense</h1>
    <form class="panel">
      <label>Item<input id="item" maxlength="50" required value="Paper stock"></label>
      <label>Category<select id="category">
        <option>Supplies</option><option>Courier</option><option>Rent</option><option>Other</option>
      </select></label>
      ${amountBox(500)}${formButtons("Save expense", cancel)}
    </form>`);
  bindForm(amount => ({
    error: validateEntry("item", amount),
    message: "Expenses after saving · " + money(totals(data).expenses + amount)
  }), value => {
    data.costs.unshift({ item: field("item").value.trim(), type: field("category").value, value });
    home("Expense saved. " + money(value) + " added to expenses.");
  });
}

function expenseLog(message = "") {
  const rows = data.costs.map((cost, i) => `<div class="pair">
    <div class="grow"><b>${safe(cost.item)}</b><small>${safe(cost.type)}</small></div>
    <b>${money(cost.value)}</b>${action("Remove", "removeCost(" + i + ")", "tiny danger")}
  </div>`).join("");
  show(`${back()}<h1>Expense log</h1>${note(message)}
    <div class="pair owed">Total expenses <b>${money(totals(data).expenses)}</b></div>
    <div class="panel entries">${rows || "No expenses recorded."}</div>
    ${action(icon("Plus") + "Add expense", "expenseForm('expenseLog()')")}`);
}

function removeCost(i) {
  const cost = data.costs[i];
  const after = totals(data).expenses - cost.value;
  if (confirm(`Remove ${cost.item} (${money(cost.value)})? Expenses will fall to ${money(after)}.`)) {
    data.costs.splice(i, 1);
    expenseLog("Expense removed.");
  }
}

function invoiceForm() {
  show(`${back()}<h1>New invoice</h1>
    <form class="panel">
      <label>Client name<input id="client" maxlength="45" required placeholder="Client or shop name"></label>
      ${amountBox()}
      <p class="info">This invoice stays unpaid until you record a payment.</p>
      ${formButtons("Create invoice", "home()")}
    </form>`);
  bindForm(amount => ({
    error: field("amount").value ? validateEntry("client", amount) : "",
    message: amount ? "Still owed after saving · " + money(totals(data).owed + amount) : ""
  }), total => {
    const id = Math.max(...data.invoices.map(inv => inv.id)) + 1;
    const client = field("client").value.trim();
    data.invoices.unshift({ id, client, total, payments: [], original: 0 });
    invoice(0, "Invoice created. No cash collected yet.");
  });
}

function resetDemo() {
  if (confirm("Discard this session and restore the two sample invoices?")) {
    data = initialData();
    home();
  }
}

home();
