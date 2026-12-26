[← Back to Daftar](../README.md)

# Designing for the print counter

Mariam owns Ink House, a small print shop in Cairo. A customer asks what they still owe while she is buying paper. The invoice total is in her notebook, the deposit is in a message and another customer is waiting.

Mariam is a fictional persona. This scenario guides the design and defines questions for future testing. No shop owners were interviewed.

## What should the first screen show?

The project considered three starting points.

| Model | Works well when… | Cost at the counter |
| --- | --- | --- |
| Daybook | Reconciling a shift by date | Finding a deposit may require remembering which day it arrived. |
| Guided form | Recording an unfamiliar transaction | Earlier answers can disappear from view after an interruption. |
| **Overview and linked invoices** | Checking cash flow or looking up a client by name | Detailed entries need a second screen. |

Daftar starts with the overview. A dated expense log in Figma borrows from the daybook. A balance preview borrows the review step from the guided form.

## From a user need to a control

| What Mariam needs | Interface choice | How to check it |
| --- | --- | --- |
| See available cash quickly | Large net figure and a separate **Still owed** row | Create an unpaid invoice. Only the amount owed should rise. |
| Explain the deposit without doing the subtraction | Amount due, total, amount paid and history in one view | Open Nile Studio. EGP 2,000 paid on EGP 5,000 leaves EGP 3,000. |
| Recognize a closed job | Text labels and colour show the invoice status | Open Atlas Café. It shows **Paid** and has no payment button. |
| Catch an incorrect receipt | The preview states the exact excess | Try EGP 4,000 on the opening Nile Studio balance. Saving should be unavailable. |
| Recover after an interruption | Undo shows the customer, payment and restored balance | Save EGP 1,000. Choose **Keep payment**, then try again and confirm the reversal. |

## Catching a payment error

![Invoice balance, excess payment warning and corrected balance preview](../assets/payment-flow.png)

A receipt for EGP 4,000 would exceed this balance by EGP 1,000. Showing the excess next to the entry lets Mariam correct it while the customer is still at the counter. The revised preview shows how much will remain after saving.

## What to test next

Give five small business operators the starting data and no hints. These are proposed targets, not study results.

- At least four identify the amount still owed within ten seconds.
- At least four can log a paper purchase within thirty seconds.
- No participant can save an amount above the invoice balance.
- At least four reverse their latest entry and identify the restored balance.
- At least four rate their confidence in the balance at four or five out of five.

[Review the annotated wireframes](https://www.figma.com/design/jChzzAMFI2Y3e2CRCqaLCo/Daftar?node-id=2-3) · [Open the design file](https://www.figma.com/design/jChzzAMFI2Y3e2CRCqaLCo/Daftar?node-id=1-2)
