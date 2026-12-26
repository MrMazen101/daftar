[![Daftar — Cash flow for small shops. The overview and a partially paid invoice in Figma.](assets/cover.png)](https://daftar-ink-house.sappymochi2048.chatgpt.site/)

<p align="center">
  <a href="https://daftar-ink-house.sappymochi2048.chatgpt.site/"><strong>Open live demo</strong></a>
  &nbsp; · &nbsp;
  <a href="https://daftar-ink-house.sappymochi2048.chatgpt.site/#demo"><strong>Play walkthrough</strong></a>
  &nbsp; · &nbsp;
  <a href="https://www.figma.com/proto/jChzzAMFI2Y3e2CRCqaLCo/Daftar?page-id=0%3A1&amp;node-id=1-2&amp;starting-point-node-id=1%3A2&amp;scaling=scale-down&amp;content-scaling=fixed">Figma prototype</a>
  &nbsp; · &nbsp;
  <a href="https://www.figma.com/design/jChzzAMFI2Y3e2CRCqaLCo/Daftar?node-id=2-3">Wireframes</a>
  &nbsp; · &nbsp;
  <a href="docs/design.md">Design decisions</a>
</p>

# Daftar

A customer pays EGP 2,000 toward a print job worth EGP 5,000. How much can the shop spend today, and how much should it collect at pickup?

**Daftar** keeps cash received, expenses paid and outstanding invoices separate. This mobile-first HCI project includes a working browser demo and an interactive Figma prototype. Both follow the same fictional print shop, Ink House.

## Explore Daftar

- **Guided walkthrough** — Pause, go back or replay a receipt. The tour uses its own sample data and restores your entries when you exit.
- **Browser demo** — Create invoices, type amounts in Western or Arabic digits, log expenses and undo payments. Refresh the page or select **Reset demo** to restore the sample data.
- **Figma prototype** — Follow the same tasks with preset amounts. The images in this README show the Figma screens.

## Try invoice #1042

Open **Nile Studio** and select **Record payment**. Try **4,000** first. The invoice has only EGP 3,000 outstanding, so Daftar shows the EGP 1,000 excess and blocks the save. Select **1,000** instead to preview the new balance before saving.

[![Follow invoice 1042 from a blocked overpayment to a receipt and an updated cash balance](assets/daftar-demo.gif)](https://daftar-ink-house.sappymochi2048.chatgpt.site/#demo)

### Check the totals

For a second example, reset the demo and buy paper before recording the payment. Follow the rows in order. All amounts are in Egyptian pounds.

| Action | Collected | Expenses | Net cash flow | Still owed |
| --- | ---: | ---: | ---: | ---: |
| Open Ink House | 8,000 | 2,500 | 5,500 | 3,000 |
| Buy paper for 500 | 8,000 | 3,000 | 5,000 | 3,000 |
| Attempt to collect 4,000 | 8,000 | 3,000 | 5,000 | 3,000 |
| Record a payment of 1,000 | 9,000 | 3,000 | 6,000 | 2,000 |
| Collect the remaining 2,000 | 11,000 | 3,000 | 8,000 | 0 |

After the last payment, **Paid** replaces **Partial** and the payment button disappears. **Undo last payment** restores the previous balance while keeping the original deposit.

## Run it locally

Download the repository, extract it and open [index.html](index.html) in a browser. No installation, account or network connection is required.

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page structure, navigation and inline icons |
| [src/ledger.js](src/ledger.js) | Amount parsing, invoice balances, payment rules and monthly totals |
| [src/app.js](src/app.js) | Forms, previews, validation feedback and recovery |
| [src/tour.js](src/tour.js) | Guided walkthrough, playback controls and session recovery |
| [src/styles.css](src/styles.css) | Responsive layout, focus states and status colours |
| [tests/ledger.test.js](tests/ledger.test.js) | Automated checks for the same calculations the browser uses |

Money is stored as integer piastres. The parser reads both `123.45` and `١٢٣٫٤٥` as `12345`. Totals come from the current receipts and expenses, so undoing an entry also updates the overview.

Run the tests with Node.js 20 or later. There are no packages to install.

```sh
node --test
```

## Scope

This is a teaching prototype. All data stays in memory until the page reloads. It does not connect to a bank, process payments or store real customer records.

Icons by [Lucide](https://lucide.dev/) and Feather contributors. See [third-party notices](assets/NOTICE.txt).
