const test = require("node:test");
const assert = require("node:assert/strict");
const {
  initialData, parseAmount, paid, due, statusOf, totals,
  checkPayment, recordPayment, undoPayment
} = require("../src/ledger.js");

// All ledger values are in piastres. Use the same input parser as the app.
const egp = parseAmount;

test("supports Arabic and Western digits and keeps exact piastres", () => {
  assert.equal(egp("١٢٣٫٤٥"), 12345);
  assert.equal(egp(" 123.45 "), 12345);
  assert.equal(egp("0.1") + egp("٠٫٢"), 30);
  assert.equal(egp("0.01"), 1);
});

test("rejects negative, empty, ambiguous and over-precise amounts", () => {
  for (const input of ["", "0", "-1", "1.234", "1,2", "1e6", "Infinity", "12abc"]) {
    assert.equal(egp(input), 0, input);
  }
});

test("an unpaid invoice increases the outstanding balance without adding cash", () => {
  const shop = initialData();
  const initial = totals(shop);
  const job = { total: egp(250), payments: [], original: 0 };
  shop.invoices.push(job);
  assert.equal(statusOf(job), "Unpaid");
  assert.deepEqual(totals(shop), { ...initial, owed: initial.owed + egp(250) });
});

test("buying paper changes cash flow without changing the client's balance", () => {
  const shop = initialData();
  shop.costs.push({ item: "Paper", value: egp(500) });
  assert.deepEqual(totals(shop), {
    collected: egp(8000), expenses: egp(3000), net: egp(5000), owed: egp(3000)
  });
  shop.costs.pop();
  assert.equal(totals(shop).net, egp(5500));
});

test("an invalid receipt reports the excess and leaves the invoice intact", () => {
  const job = initialData().invoices[0];
  assert.match(checkPayment(job, egp(4000)), /Over by EGP 1,000/);
  for (const amount of [egp(4000), 0, -2, 2.5, NaN, Infinity]) {
    assert.equal(recordPayment(job, amount), false);
  }
  assert.deepEqual(job.payments, [egp(2000)]);
});

test("a receipt can settle the invoice exactly once", () => {
  const shop = initialData();
  const job = shop.invoices[0];
  assert.ok(recordPayment(job, egp(1000)));
  assert.equal(statusOf(job), "Partial");
  assert.equal(due(job), egp(2000));
  assert.ok(recordPayment(job, due(job)));
  assert.equal(statusOf(job), "Paid");
  assert.equal(paid(job), job.total);
  assert.equal(totals(shop).owed, 0);
  assert.equal(recordPayment(job, 1), false);
});

test("undo removes only receipts recorded during the session", () => {
  const shop = initialData();
  const job = shop.invoices[0];
  const original = totals(shop);
  recordPayment(job, egp(1000));
  recordPayment(job, egp(2000));
  assert.ok(undoPayment(job));
  assert.equal(due(job), egp(2000));
  assert.ok(undoPayment(job));
  assert.equal(undoPayment(job), false);
  assert.deepEqual(totals(shop), original);
});
