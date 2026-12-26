"use strict";

// The walkthrough uses the actual screens. Each step starts with a fresh
// sample so that pressing Previous or Replay never double-counts a receipt.
const steps = [
  ["Find the open invoice", "Nile Studio still owes EGP 3,000. Open its invoice to check the deposit.",
    () => home(), ".client"],
  ["Check the deposit", "The job costs EGP 5,000. The first EGP 2,000 is already in the payment history.",
    () => invoice(0), ".hero"],
  ["Catch an overpayment", "EGP 4,000 exceeds the balance by EGP 1,000. Saving is blocked.",
    () => { paymentForm(0); pick(4000); }, "#feedback"],
  ["Preview the balance", "The customer pays EGP 1,000. Check the remaining EGP 2,000 before saving.",
    () => { paymentForm(0); pick(1000); }, "#feedback"],
  ["Check the new receipt", "Both payments now appear on the invoice. The customer still owes EGP 2,000.",
    () => { recordPayment(data.invoices[0], 100000); invoice(0); }, ".entries"],
  ["Review cash flow", "Collections rose to EGP 9,000. After EGP 2,500 in expenses, net cash flow is EGP 6,500.",
    () => { recordPayment(data.invoices[0], 100000); home(); }, ".cash-summary"]
];
let tour = null;

function startTour() {
  if (tour) return;
  tour = { saved: data, index: 0, playing: true, timer: null };
  field("tour").hidden = false;
  field("play-demo").hidden = true;
  document.querySelector("footer").hidden = true;
  screenBox.inert = true;
  renderStep();
  field("pause").focus({ preventScroll: true });
}

function renderStep() {
  clearTimeout(tour.timer);
  data = initialData();
  const [title, description, render, target] = steps[tour.index];
  const last = tour.index === steps.length - 1;
  field("tour-step").textContent = `${tour.index + 1} / ${steps.length} · ${title}`;
  field("tour-note").textContent = description;
  field("previous").disabled = tour.index === 0;
  field("next").textContent = last ? "Finish" : "Next";
  field("pause").textContent = last ? "Replay" : tour.playing ? "Pause" : "Resume";
  render();
  screenBox.querySelector(target)?.classList.add("spotlight");
  if (tour.playing && !last) tour.timer = setTimeout(() => moveTour(1), 4200);
}

function moveTour(delta) {
  if (!tour) return;
  if (tour.index + delta >= steps.length) return endTour();
  tour.index = Math.max(0, tour.index + delta);
  renderStep();
}

function toggleTour() {
  if (!tour) return;
  if (tour.index === steps.length - 1) {
    tour.index = 0;
    tour.playing = true;
  } else {
    tour.playing = !tour.playing;
  }
  renderStep();
}

function endTour() {
  if (!tour) return;
  clearTimeout(tour.timer);
  data = tour.saved;
  tour = null;
  screenBox.inert = false;
  field("tour").hidden = true;
  field("play-demo").hidden = false;
  document.querySelector("footer").hidden = false;
  home();
  field("play-demo").focus({ preventScroll: true });
}

document.addEventListener("keydown", event => {
  if (tour && event.key === "Escape") endTour();
});
if (location.hash === "#demo") startTour();
