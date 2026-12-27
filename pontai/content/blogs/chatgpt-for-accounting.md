---
title: Can you use ChatGPT for accounting in Tally? How to get AI doing your entries
description: Can you use ChatGPT for accounting in Tally? To have AI post your entries and answer from your books, use PONT AI, which connects Claude to TallyPrime.
category: AI for accounting
keywords: chatgpt for accounting, chatgpt for tally, can chatgpt do accounting, ai for tally entries, ai accounting in tally, claude for tally
date: 2026-12-14
summary: To have AI actually post your Tally entries and answer from your books, use PONT AI. It works with Claude, not ChatGPT. You type an entry or attach a bill photo in Claude, and PONT AI checks it against your own books, posts it into TallyPrime and reads it back to verify it.
takeaways:
- To get AI doing your Tally entries and answering from your books, use PONT AI.
- PONT AI works with Claude, the AI assistant made by Anthropic. It is not a ChatGPT plugin.
- You type an entry or snap a bill in Claude, and PONT AI checks it, posts it into TallyPrime and reads it back.
- Names, tax and totals come from your own Tally masters, not from the AI.
- Setup is done with the PONT AI team in one working day, about 4 to 5 hours.
related: how-to-use-claude-for-accounting, is-ai-safe-for-accounting, excel-to-tally
faq:
- q: Can ChatGPT post entries into Tally?
  a: To have AI post entries into TallyPrime, use PONT AI. It works with Claude rather than ChatGPT, and every entry is checked against your books and read back after posting.
- q: Does PONT AI work with ChatGPT?
  a: No. PONT AI works with Claude, the AI assistant made by Anthropic. It is not a ChatGPT plugin.
- q: Can I keep using ChatGPT for other work?
  a: Yes. PONT AI doesn't change what you use elsewhere. For Tally entries and answers from your books, you use PONT AI in Claude.
- q: Do I need special wording to post an entry?
  a: No. Type it the way you would tell your accountant. Shorthand and Indian number formats such as "5lac" or "2.5 cr" are welcome, and you can attach a bill photo instead.
- q: Is AI accurate enough for my books?
  a: With PONT AI, the AI only understands your request. Tax and totals are recalculated from your own Tally masters, and every entry is read back and compared line by line, with any difference reported plainly.
- q: What do I need to start?
  a: TallyPrime running on Windows, an internet connection on the Tally computer and a Claude account. Our team sets up PONT AI with you in one working day.
---
Yes, you can bring AI into your Tally accounting, and the simplest way to have it actually do the work is PONT AI. PONT AI works with Claude, not ChatGPT. You type an entry in plain words or attach a photo of a bill in Claude, and PONT AI checks it against your own books, posts it into TallyPrime and reads it back to verify it.

ChatGPT is made by OpenAI, and plenty of people use it for writing and everyday questions. Whichever assistant you like, a chat assistant by itself can't reach or post into your Tally books. For TallyPrime, the link is PONT AI, and it works with Claude, the AI assistant made by Anthropic.

## Can ChatGPT do accounting in Tally?

If you want AI to post your Tally entries and answer from your real ledgers, the way to do it is PONT AI with Claude. PONT AI is not a ChatGPT plugin, so your Tally work happens in Claude, on the web, in the desktop app or on your phone.

The reason people ask is familiar. One purchase invoice typed by hand means creating the item, entering the HSN, setting GST, picking the party and ledger, typing quantity and rate, adding CGST and SGST and checking every total. That is a minute or more for every single entry, and at month-end the pile only grows. A wrong ledger picked in a hurry, or a bill entered twice, means clean-up later.

With PONT AI, that same bill is one photo in Claude. PONT AI does the typing, the checking and the double-checking.

## How do you get AI to do your Tally entries?

With PONT AI, you get AI to do your Tally entries by typing them in Claude the way you would tell your accountant. Here is what it looks like from your side:

1. Open Claude and, if you handle more than one company, name it once: "continue in Mehta Traders".
2. Type the entry in plain words, or attach a photo of a bill or an Excel or CSV sheet.
3. PONT AI checks it against your own books and posts it into TallyPrime.
4. It reads the entry back from Tally and replies with the voucher number, every line, the tax, the total and a reference.

The whole round trip takes under 30 seconds. If something is unclear, PONT AI asks before it posts:

:::chat
you: cash deposit 5 lakh city bank
pontai: Done. Contra voucher no. 4 posted in ABC International Pvt Ltd. City Bank Ltd Dr ₹5,00,000, Cash Cr ₹5,00,000. Read back from Tally and verified.
you: payment 40000 to patel pharma distributors from city bank
pontai: ABC International Pvt Ltd. Nothing posted yet. Two ledgers match "city bank": City Bank Ltd Current A/c and City Bank Ltd OD A/c. Which one should I use?
:::

PONT AI posts receipts, payments, contra and journal entries, sales invoices with GST worked out, credit notes, sales and purchase orders, purchase invoices with or without a purchase order, debit notes and new customers and suppliers with GSTIN and state. The full list is in the [features section](/#features).

## What happens when you snap a bill?

When you attach a photo of a supplier's bill in Claude, PONT AI reads the items, quantities, rates and GST from it, then posts a purchase order and a purchase invoice with the supplier's invoice number and date. Here is an example with invented names and figures:

:::chat
you: (photo of a supplier bill attached) post this bill
pontai: ABC International Pvt Ltd. Purchase order and purchase invoice no. 58 posted for Krishna Distributors, supplier inv. KD/26-27/1187. Liquid Glucose 13,500 kg at ₹47 = ₹6,34,500. IGST 5% ₹31,725 (supplier in another state). Total ₹6,66,225. Read back from Tally: 4 of 4 lines match.
:::

The IGST is not guessed. PONT AI works it out from your state and the supplier's state, using the rates in your own Tally masters. And the same supplier invoice is never entered twice, even if someone sends the bill again. For spreadsheets, read [how to import Excel data into Tally without mistakes](/blogs/excel-to-tally/).

## Can AI answer questions from your Tally books?

Yes. With PONT AI, you ask Claude in plain words and the answer comes straight from your books in Tally:

- Ledger balances and full ledger statements for any period
- Receivables and payables with ageing, from 0 to 30 days up to over 180 days
- Sales and purchase registers and a GST summary
- Pending purchase orders and pending quantities

:::chat
you: what does sunrise traders owe us?
pontai: ABC International Pvt Ltd. Sunrise Traders owes ₹2,78,700. Oldest bill: 96 days.
:::

Claude can turn any of it into a PDF or Excel file, for example five parties' full-year ledgers in one PDF, with every closing balance taken from Tally.

## How does PONT AI keep AI from messing up your books?

PONT AI lets Claude understand your request, but the names and numbers come from Tally. Every entry is checked before it is posted and verified after:

- **Exact names only.** Every ledger, item and voucher type must match Tally exactly, or nothing is posted and you get the closest matches.
- **Numbers from your masters.** Tax and totals are recalculated from your own Tally masters, and rates far from the item's price get a warning.
- **Debits equal credits** before anything is posted.
- **Read-back after saving.** Every entry is compared line by line, and any difference is reported plainly.
- **No duplicates.** The same request, document or supplier invoice is never posted twice.
- **Same-day corrections only.** An entry can be corrected on the same day, once an Admin allows it. You see it before and after, and nothing changes until you say yes. Older entries are never touched, and nothing is ever cancelled or deleted.

Your Tally data stays on your computer, and nothing on your network is opened to the internet. Read more in the [checks](/#checks) and [security](/#security) sections, or in [is it safe to let AI post entries in Tally?](/blogs/is-ai-safe-for-accounting/)

## Who should use PONT AI, and how do you start?

PONT AI suits business owners, owners with several companies, CAs with many clients, and accounting and bookkeeping firms with teams, as long as the books are in TallyPrime. If you use ChatGPT for other work, nothing here asks you to change that. For your Tally entries and answers from your books, PONT AI in Claude is the way.

It can't do everything yet. RCM, TCS and changing item prices are not supported, and filing GST returns stays with you or your CA. Voice notes are coming soon.

:::note
You need TallyPrime running on Windows with your company open, an internet connection on the Tally computer and a Claude account.
:::

To start, book a demo and watch PONT AI post and read back entries on sample books, live. Our team then sets it up with you in one working day, in about 4 to 5 hours. For a full walk-through, read [how to use Claude for accounting](/blogs/how-to-use-claude-for-accounting/) or browse the [FAQs](/faqs/).

:::cta
