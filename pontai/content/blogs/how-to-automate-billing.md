---
title: How to automate billing in Tally: sales invoices, purchase bills and GST
description: How to automate billing in Tally: post sales invoices, purchase bills from a photo, credit and debit notes with GST worked out and every entry checked.
category: Billing
keywords: how to automate billing, billing automation, automate invoices in tally, automate purchase bill entry, automate sales invoices
date: 2026-12-14
summary: To automate billing in Tally, describe each invoice in plain words or attach a photo of the bill, and let a connected tool match it to your own masters, work out GST, post it and read it back. PONT AI does this through Claude for sales invoices, purchase bills, credit notes and debit notes.
takeaways:
- Billing automation should remove the typing, not the checks: names, tax, totals and duplicates are verified before anything posts.
- GST is worked out from your Tally masters: CGST and SGST within your state, IGST when the party is in another state.
- A photo of a supplier bill becomes a purchase order and a purchase invoice, with the supplier's invoice number and date.
- Purchase invoices are posted against a purchase order, and PDF bills are coming soon, so work around those limits.
related: how-to-improve-billing-system, how-to-use-claude-for-billing, excel-to-tally
faq:
- q: Can I automate sales invoices in Tally without changing my masters?
  a: Yes. PONT AI uses your existing parties, stock items, ledgers and voucher types. Names must match Tally exactly, and if one doesn't, nothing is posted and you get the closest matches to choose from.
- q: How does automated billing decide between CGST plus SGST and IGST?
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
To automate billing in Tally, you stop keying each invoice field by field and instead describe it in plain words or attach a photo of the bill. A tool connected to TallyPrime then picks the party, items and ledgers from your own masters, works out GST, posts the voucher and confirms what went in. PONT AI does this through Claude for sales invoices, purchase bills, credit notes and debit notes, and checks every entry before and after it is saved.

This guide covers what billing automation can handle today, how each kind of bill flows into Tally, how GST is worked out, and where the limits are, so you know what to expect before you change anything in your office.

## What does billing automation mean for a Tally user?

Billing automation means the typing part of billing is done for you while the rules stay yours. Your party masters, stock items, GST details and voucher types in Tally remain the source of truth, and the automation only fills them in and checks the result.

In most offices, billing work falls into four groups:

| Bill type | Tally voucher | What gets keyed in by hand today |
|---|---|---|
| Sales invoice | Sales (F8) | Customer, items, quantities, rates, sales ledger, GST |
| Purchase bill | Purchase (F9) | Supplier, supplier invoice number and date, items, GST |
| Sales return | Credit Note (Ctrl+F8) | Customer, returned items, quantities, GST |
| Purchase return | Debit Note (Ctrl+F9) | Supplier, original bill, returned items, GST |

Each of these is repetitive and follows fixed rules, which makes it a good fit for automation. Each is also easy to get wrong in a hurry: a wrong state on a party, a mistyped rate, or the same supplier bill entered twice. Good billing automation removes the typing and adds checks, rather than simply typing faster.

## How do you automate sales invoices in Tally?

You automate a sales invoice by describing it in one message: the customer, the items, the quantities and the rates. PONT AI matches each name against your Tally masters, works out GST, posts the invoice and reads it back to confirm it.

The steps look like this:

1. Name the company once in the chat, for example "continue in Mehta Traders". Every request in that chat goes to that company until you name another.
2. Type the invoice the way you would tell a colleague: customer, items, quantity and rate.
3. PONT AI checks that the customer, each item and the sales ledger exist in Tally with exactly those names. If one doesn't, nothing is posted and you get the closest matches to choose from.
4. It compares each rate with the item's price in Tally and warns you when a rate is far off.
5. It recalculates tax and totals from your own masters, makes sure debits equal credits, and posts the invoice.
6. It reads the saved voucher back from Tally, compares it line by line, and shows you exactly what went in.

Here is what that looks like in practice:

:::chat
you: continue in Mehta Traders
pontai: Working in Mehta Traders.
you: sales invoice to sunrise traders, 20 office chairs at 5000, sales 18%
pontai: Done. Sales invoice no. 212 posted in Mehta Traders. Sunrise Traders Dr ₹1,18,000. Office Chair 20 nos at ₹5,000, Sales 18% Cr ₹1,00,000. CGST ₹9,000, SGST ₹9,000. Total ₹1,18,000. Read back from Tally and verified.
:::

PONT AI posts a checked entry straight away and shows you what was entered. It only stops to ask when something is unclear, such as two ledgers with similar names. A long invoice is not a problem either: one voucher can carry up to 1,000 item lines.

### Who decides between CGST plus SGST and IGST?

Your Tally masters decide. Under GST, a supply within your own state generally carries CGST and SGST in equal halves, and a supply to a party in another state carries IGST at the full rate. PONT AI compares your company's state with the party's state as recorded in Tally and applies the right one.

| Your state and the party's state | Tax on a ₹1,00,000 sale at 18% | Invoice total |
|---|---|---|
| Same state | CGST ₹9,000 + SGST ₹9,000 | ₹1,18,000 |
| Different states | IGST ₹18,000 | ₹1,18,000 |

The AI does not invent the tax figure. Tax and totals come from your own masters, so the result is only as good as the GST details on your items and parties. That is why clean masters matter, and we cover them in [how to improve your billing system](/blogs/how-to-improve-billing-system/).

:::note
New customer? PONT AI can create the customer with GSTIN, registration type and state before the invoice. It can't create stock items, so add new items in Tally first.
:::

## How do you automate purchase bill entry from a photo?

To automate purchase bill entry, attach a photo of the supplier's bill in Claude, on the web, desktop or phone app. PONT AI reads the supplier, invoice number and date, items, quantities, rates and GST from the photo, checks them against your books, then posts a purchase order and a purchase invoice against it, with the supplier's invoice number and date.

Before it posts, a purchase bill goes through checks that matter most for input tax:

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

If you receive many bills as a spreadsheet instead, Excel and CSV files work too, either in Claude or through the PONT AI desktop app's checked import. See [how to import Excel data into Tally without mistakes](/blogs/excel-to-tally/).

## What about credit notes, debit notes and duplicate bills?

Returns are handled the same way as bills. A sales return becomes a credit note with items, and a purchase return becomes a debit note posted against the original purchase invoice. You describe the return, and PONT AI checks the names, works out the GST and reads the note back after saving.

For example, "credit note for Sunrise Traders, 2 office chairs returned at 5000" would become a credit note for ₹10,000 plus CGST ₹900 and SGST ₹900, a total of ₹11,800, posted in the company you named.

Duplicates are blocked at three levels:

1. **The same request** is never posted twice, even if the connection drops.
2. **The same document**, such as a bill photo you attach a second time, is never posted twice.
3. **The same supplier invoice** is never entered twice.

One more rule protects your history: PONT AI never edits, cancels or deletes existing vouchers. If an old invoice needs correcting, you make that change yourself in Tally. For the full list of safeguards, see [the checks that matter when AI posts entries in Tally](/blogs/is-ai-safe-for-accounting/).

## What can't billing automation in Tally do yet?

PONT AI covers everyday sales and purchase billing, but not everything. Being clear about the gaps helps you decide what to automate now and what to keep doing by hand.

- **Purchase invoices need a purchase order.** A purchase invoice is always posted against a purchase order. From a bill photo, PONT AI posts both. A standalone purchase invoice without a purchase order isn't supported yet.
- **PDF bills are coming soon.** Photos of bills, Excel and CSV work today. PDF bills, voice notes, and Hindi and Gujarati are coming soon.
- **E-invoices and e-way bills.** They aren't on PONT AI's list of supported entries. PONT AI posts and checks vouchers in Tally, so keep your current process for e-invoicing, e-way bills and sending invoices to customers.
- **Some vouchers and masters are out of scope.** Stock journals, delivery and receipt notes, batch-wise items, creating stock items and changing prices are not supported yet.
- **Some tax work stays with you.** RCM, TDS and TCS, and GST return filing are not supported yet.

It also needs TallyPrime running on Windows with your company open, and an internet connection on the Tally computer. Tally pauses for a second or two while it answers a request.

## Where should you start with billing automation?

Start with the bills you key in most often, usually sales invoices and supplier bills, and make sure your party and item masters are complete before you automate anything. Once the masters are right, typed invoices and bill photos post quickly, and the checks are there for the mistakes that slip through when bills are typed in a hurry.

If you want to see the whole flow inside Claude, from a bill photo to a posted invoice, read [how to use Claude for billing](/blogs/how-to-use-claude-for-billing/). You can also see every check on the [checks section](/#checks) or browse the [FAQs](/faqs/). Setup is done with the PONT AI team in one working day, about 4 to 5 hours.

:::cta
