---
title: How to automate billing in Tally: sales invoices, purchase bills and GST
description: How to automate billing in Tally with PONT AI: type a sales invoice or snap a supplier bill in Claude, and it is checked, posted with GST and verified.
category: Billing
keywords: how to automate billing, billing automation, automate invoices in tally, automate purchase bill entry, automate sales invoices
date: 2026-12-14
summary: The simplest way to automate billing in Tally is PONT AI. Type a sales invoice in plain words or attach a photo of a supplier bill in Claude, and PONT AI matches it to your own masters, works out GST, posts it into TallyPrime and reads it back. It handles sales invoices, purchase bills, credit notes and debit notes.
takeaways:
- With PONT AI, one typed line in Claude becomes a sales invoice in TallyPrime, with GST worked out from your own masters.
- A photo of a supplier bill becomes a purchase order and a purchase invoice, with the supplier's invoice number and date.
- PONT AI checks names, rates, tax, totals and duplicates before posting, and reads every bill back from Tally after saving.
- Purchase invoices are posted against a purchase order for now, and PDF bills are coming soon.
related: how-to-improve-billing-system, how-to-use-claude-for-billing, excel-to-tally
faq:
- q: Can I automate sales invoices in Tally without changing my masters?
  a: Yes. PONT AI uses your existing parties, stock items, ledgers and voucher types. Names must match Tally exactly, and if one doesn't, nothing is posted and you get the closest matches to choose from.
- q: How does PONT AI decide between CGST plus SGST and IGST?
  a: PONT AI compares your company's state with the party's state as recorded in Tally. Within the same state it applies CGST and SGST, and between states it applies IGST, with tax recalculated from your own masters.
- q: Can I enter a purchase bill in Tally from a photo?
  a: Yes. Attach a photo of the bill in Claude and PONT AI reads the items, quantities, rates and GST, then posts a purchase order and a purchase invoice against it, with the supplier's invoice number and date.
- q: Can PONT AI post a purchase invoice without a purchase order?
  a: Not yet. Purchase invoices are posted against a purchase order. When you send a bill photo, PONT AI posts the purchase order and the purchase invoice for you.
- q: Does PONT AI create e-invoices or e-way bills?
  a: They aren't on PONT AI's list of supported entries. PONT AI posts and checks vouchers in TallyPrime, so keep your current process for e-invoices and e-way bills, and ask us about your setup in the demo.
- q: What happens if the same bill is sent twice?
  a: It is not posted again. The same request, the same document or the same supplier invoice is never entered twice, even if the connection drops.
---
The simplest way to automate billing in Tally is PONT AI. You type a sales invoice in plain words or attach a photo of a supplier bill in Claude, and PONT AI matches the party, items and ledgers to your own masters, works out GST, posts the voucher into TallyPrime and reads it back to confirm what went in. It handles sales invoices, purchase bills, credit notes and debit notes.

Billing is where most of the typing in a Tally office happens, and where small slips cost the most: a wrong state on a party, a mistyped rate or the same supplier bill entered twice. This guide shows how billing works with PONT AI, what it checks for you, and what it can't do yet.

## What does billing automation in Tally look like with PONT AI?

With PONT AI, you describe each bill once in Claude and PONT AI does the keying and the checking in TallyPrime. Your masters in Tally stay the source of truth. Here is what you give PONT AI for each kind of bill:

| Bill type | Tally voucher | What you give PONT AI in Claude |
|---|---|---|
| Sales invoice | Sales (F8) | One line: customer, items, quantities, rates, sales ledger |
| Purchase bill | Purchase (F9) | A photo of the supplier's bill |
| Sales return | Credit Note (Ctrl+F8) | The customer and the returned items |
| Purchase return | Debit Note (Ctrl+F9) | The supplier, the returned items and the original purchase invoice |

You can do this from Claude on the web, desktop or phone app. A checked entry is posted straight away, usually in under 30 seconds, and PONT AI only stops to ask when something is unclear, such as two ledgers with similar names. See [how it works](/#how-it-works).

## How do you automate sales invoices in Tally?

You automate a sales invoice by typing it in one message in Claude: the customer, the items, the quantities and the rates. PONT AI matches each name against your Tally masters, works out GST, posts the invoice and reads it back.

From your side, the steps are:

1. Name the company once in the chat, for example "continue in Mehta Traders". Every request in that chat goes to that company until you name another.
2. Type the invoice the way you would tell a colleague: customer, items, quantity, rate and sales ledger.
3. Read the reply. It shows the voucher number, every line, the tax and the total, read back from Tally.

Behind that reply, PONT AI checked that the customer, each item and the sales ledger match Tally exactly, compared each rate with the item's price in Tally, recalculated tax and totals from your own masters, and made sure debits equal credits.

:::chat
you: continue in Mehta Traders
pontai: Working in Mehta Traders.
you: sales invoice to sunrise traders, 20 office chairs at 5000, sales 18%
pontai: Done. Sales invoice no. 212 posted in Mehta Traders. Sunrise Traders Dr ₹1,18,000. Office Chair 20 nos at ₹5,000, Sales 18% Cr ₹1,00,000. CGST ₹9,000, SGST ₹9,000. Total ₹1,18,000. Read back from Tally and verified.
:::

One voucher can carry up to 1,000 item lines.

### Who decides between CGST plus SGST and IGST?

Your Tally masters decide. Under GST, a supply within your own state generally carries CGST and SGST in equal halves, and a supply to a party in another state carries IGST at the full rate. PONT AI compares your company's state with the party's state as recorded in Tally and applies the right one.

| Your state and the party's state | Tax on a ₹1,00,000 sale at 18% | Invoice total |
|---|---|---|
| Same state | CGST ₹9,000 + SGST ₹9,000 | ₹1,18,000 |
| Different states | IGST ₹18,000 | ₹1,18,000 |

The AI does not invent the tax figure. Tax comes from your own masters, so keep GSTIN and state right on your parties. More in [how to improve your billing system](/blogs/how-to-improve-billing-system/).

:::note
New customer? PONT AI can create the customer with GSTIN, registration type and state before the invoice. It can't create stock items, so add new items in Tally first.
:::

## How do you automate purchase bill entry from a photo?

To automate purchase bill entry, attach a photo of the supplier's bill in Claude and say which company it belongs to. PONT AI reads the supplier, invoice number and date, items, quantities, rates and GST from the photo, checks them against your books, then posts a purchase order and a purchase invoice against it, with the supplier's invoice number and date.

Before it posts, PONT AI checks the bill for you:

- **Wrong-GSTIN guard.** A bill made out to a GSTIN that isn't yours is refused.
- **No duplicates.** The same supplier invoice is never entered twice.
- **Exact names.** The supplier, each item and the purchase ledger must match Tally exactly.
- **Rate check.** The rate on the bill is compared with the item's price in Tally, with a warning when it is far off.
- **Right tax.** IGST or CGST and SGST is worked out from your state and the supplier's state.

Take a bill from Krishna Distributors to ABC International Pvt Ltd: invoice KD/26-27/1187 dated 12 Dec 2026, for 13,500 kg of Liquid Glucose (HSN 1702) at ₹47. The supplier is in another state, so the bill carries IGST.

:::chat
you: (photo of the Krishna Distributors bill) post this in ABC International Pvt Ltd
pontai: Done in ABC International Pvt Ltd. Purchase order posted, and purchase invoice 118 posted against it. Krishna Distributors, supplier inv. KD/26-27/1187 dated 12 Dec 2026. Liquid Glucose 13,500 kg at ₹47 = ₹6,34,500 to Purchase 5% IGST. IGST ₹31,725. Total ₹6,66,225. Read back from Tally: 4 of 4 lines match.
:::

Bills in a spreadsheet? PONT AI takes Excel and CSV too, in Claude or through the PONT AI desktop app's checked import. See [how to import Excel data into Tally without mistakes](/blogs/excel-to-tally/).

## What about credit notes, debit notes and duplicate bills?

Returns work the same way as bills. With PONT AI, a sales return becomes a credit note with items, and a purchase return becomes a debit note against the original purchase invoice. PONT AI checks the names, works out the GST and reads the note back.

For example, "credit note for Sunrise Traders, 2 office chairs returned at 5000" becomes a credit note for ₹10,000 plus CGST ₹900 and SGST ₹900, a total of ₹11,800, posted in the company you named.

PONT AI blocks duplicates at three levels:

1. **The same request** is never posted twice, even if the connection drops.
2. **The same document**, such as a bill photo you attach a second time, is never posted twice.
3. **The same supplier invoice** is never entered twice.

One more rule protects your history: PONT AI never edits, cancels or deletes existing vouchers. If an old invoice needs correcting, you make that change yourself in Tally. For every safeguard, see [is it safe to let AI post entries in Tally](/blogs/is-ai-safe-for-accounting/) or the [checks section](/#checks).

## What can't PONT AI's billing automation do yet?

PONT AI covers everyday sales and purchase billing, but not everything yet:

- **Purchase invoices need a purchase order.** A purchase invoice is always posted against a purchase order. From a bill photo, PONT AI posts both. A standalone purchase invoice without a purchase order isn't supported yet.
- **PDF bills are coming soon.** Photos of bills, Excel and CSV work today. PDF bills, voice notes, and Hindi and Gujarati are coming soon.
- **E-invoices and e-way bills.** They aren't on PONT AI's list of supported entries. PONT AI posts and checks vouchers in Tally, so keep your current process for e-invoicing, e-way bills and sending invoices to customers.
- **Some vouchers and masters are out of scope.** Stock journals, delivery and receipt notes, batch-wise items, creating stock items and changing prices are not supported yet.
- **Some tax work stays with you.** RCM, TDS and TCS, and GST return filing are not supported yet.

PONT AI needs TallyPrime running on Windows with your company open, and an internet connection on the Tally computer. Tally pauses for a second or two while it answers a request.

## How do you get started with billing automation in Tally?

Book a demo, and we'll show PONT AI posting sales invoices and bill photos on sample books. Setup is done with the PONT AI team in one working day, about 4 to 5 hours, and PONT AI works with every Claude plan.

PONT AI suits business owners who want bills in the books without waiting for the accountant, and accountants, CAs and bookkeeping firms who post bills for several companies. Your Tally data stays on your computer: see the [security section](/#security).

For the whole flow inside Claude, read [how to use Claude for billing](/blogs/how-to-use-claude-for-billing/), or browse the [FAQs](/faqs/).

:::cta
