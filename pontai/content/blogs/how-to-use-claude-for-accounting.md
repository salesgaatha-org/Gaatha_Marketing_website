---
title: How to use Claude for accounting: a guide for Tally users
description: How to use Claude for accounting: what Claude does on its own, and how PONT AI lets it post checked entries and answer from your Tally books.
category: AI for accounting
keywords: how to use claude for accounting, claude ai accounting, claude for tally, ai accountant, claude tally, claude accounting prompts
date: 2026-12-14
summary: You can use Claude for accounting in two ways. On its own, Claude explains accounting and GST, analyses a sheet you upload and drafts emails and notes. Connected to TallyPrime through PONT AI, it posts checked entries, answers balance and ageing questions and builds ledgers and registers from your real books.
takeaways:
- On its own, Claude is good for explaining, analysing an uploaded sheet and drafting, but it cannot see your Tally books.
- Connected to TallyPrime through PONT AI, Claude can post entries, answer balance and ageing questions and build ledgers, registers and PDFs from your actual data.
- Every entry is checked against your own Tally masters before posting and read back from Tally after saving.
- Setup is done with the PONT AI team in one working day, about 4 to 5 hours.
- You still review what is posted: corrections to past entries stay in your hands, in Tally.
related: how-to-use-claude-for-billing, chatgpt-for-accounting, is-ai-safe-for-accounting
faq:
- q: Can Claude do my accounting?
  a: On its own, Claude can explain accounting rules, analyse a file you upload and draft emails and notes. To post entries and read live figures from TallyPrime, it needs a connector such as PONT AI, which checks every entry against your books and reads it back after saving.
- q: Does Claude work with Tally?
  a: Not on its own, because Claude cannot see your Tally data by itself. PONT AI connects TallyPrime to Claude, so you can post entries and ask questions about your books in plain words.
- q: Do I need a special Claude account for PONT AI?
  a: You need a Claude account. PONT AI connects to Claude as a custom connector, which works on every Claude plan.
- q: Can I use Claude for Tally from my phone?
  a: Yes. You can type requests in the Claude phone app, as long as TallyPrime is running with your company open on the computer or server where the PONT AI agent is installed.
- q: Is Claude an AI accountant that replaces my accountant or CA?
  a: No. Claude with PONT AI does the typing, checking and fetching, but judgement calls, corrections to old entries, tax filing and sign-off stay with you and your accountant.
- q: What does Claude see when it is connected to Tally?
  a: Claude sees your request, the files you attach and the answers PONT AI sends back, under your own Claude account and Anthropic's terms. Your Tally data stays on your own computer, and the PONT AI cloud stores none of it.
---
To use Claude for accounting, start with what it does well on its own: explaining rules, analysing a file you upload and drafting emails or notes. Then, if your books are in TallyPrime, connect Claude to Tally through PONT AI so it can post checked entries and answer questions from your real ledgers. This guide covers both, with example prompts and the replies you get back.

Claude is the AI assistant made by Anthropic. You can use it in a web browser, in the desktop app or on your phone.

## What can Claude do for accounting on its own?

On its own, Claude is a capable helper for accounting work that does not need your live books: explaining, analysing and drafting. It works only from what you type, paste or upload, so it cannot see your Tally data unless something connects the two.

Here is where it helps most:

- **Explain.** Ask what a contra entry is, when a debit note fits better than a journal, or why a sale to another state carries IGST while a local sale carries CGST and SGST. This is useful for new staff, and for owners who want to follow what their accountant is doing.
- **Analyse a sheet you upload.** Export an outstanding report or a sales register from Tally to Excel, attach it, and ask which parties hold most of your receivables or which bills are older than 90 days. The answer is only as good as the file, and it is a snapshot that will not change when Tally does.
- **Draft.** Payment reminders, a note to your CA explaining an unusual entry, a month-end closing checklist, or simple instructions for a junior on how you record expenses.
- **Plan an entry.** Describe a transaction and ask how it should be recorded. Treat the answer as a suggestion to check, not as an entry.

:::note
On its own, Claude does not know your ledger names, your opening balances or what has already been posted. Check any figure or ledger name it suggests before you type it into Tally.
:::

### Example prompts that work without a connection

1. "Explain the difference between a payment voucher and a journal voucher, with one example of each."
2. "I've attached our receivables export. List the five parties with the highest dues and every bill older than 90 days."
3. "Draft a polite reminder to Sunrise Traders about bills older than 60 days. Keep it under 100 words."
4. "We bought goods from a supplier in another state. Which GST applies, and why?"

If you want a wider view of what general AI chat is good for, and where it needs care, read [Can you use ChatGPT for accounting?](/blogs/chatgpt-for-accounting/). The same points apply to any AI chat.

## What changes when Claude is connected to Tally?

When Claude is connected to TallyPrime through PONT AI, it stops working from copies and starts working with your real books. You can post entries from a sentence or a bill photo, ask for balances and ageing, and get ledgers and registers as a PDF or Excel file, all checked against your own Tally masters.

It works in four parts. You type a request or attach a bill, photo or Excel sheet in Claude. The PONT AI cloud checks who you are, your role and your licence, then passes the request on; it stores no Tally data. The PONT AI agent, a small Windows service on the computer or server where Tally runs, does all the checking and posting right there. TallyPrime saves the entry, it is read back line by line, and Claude shows you the voucher number, every line, tax, total and a reference, all in under 30 seconds. You can see the flow on the [how it works](/#how-it-works) section.

| Task | Claude on its own | Claude with PONT AI |
|---|---|---|
| Explain an accounting or GST rule | Yes | Yes |
| Analyse an Excel or CSV sheet | Yes, from the file you upload | Yes, and post it into Tally after checks |
| Receipt, payment, contra or journal | Suggests it, you type it | Posts it, checked and read back |
| Sales invoice with GST | Suggests figures | Posts it, GST worked out from your masters |
| Ledger balance or statement | Only from a file you upload | From Tally, for any period |
| Receivables and payables with ageing | Only from a file you upload | From your books, 0 to 30 up to over 180 days |
| Sales and purchase registers, GST summary | Only from an export | From your books, as a PDF or Excel file |

## How do you set up Claude with Tally?

Setting up Claude with Tally through PONT AI is done with the PONT AI team in one working day, in about 4 to 5 hours. There are five steps:

1. We create your PONT AI account.
2. Switch on Tally's local connection (one setting in TallyPrime).
3. Install the PONT AI agent on your Tally computer or server.
4. Install the PONT AI desktop app and pair it.
5. Add PONT AI to Claude and say "check Tally status".

What you need: TallyPrime running on Windows with your company open, an internet connection on the Tally computer, and a Claude account. PONT AI connects to Claude as a custom connector, which works on every Claude plan. Tell us your Tally version and we will confirm it before setup.

It also works with Tally on a server used through Remote Desktop. Install the agent on the server, next to Tally, and have staff disconnect their session rather than sign out, so Tally keeps running. More details are in the [setup section](/#setup).

## What can you ask Claude once it is connected to Tally?

Once Claude is connected, type the way you would tell your accountant. Shorthand is fine ("5lac", "2.5 cr"), and you can attach a photo of a bill or an Excel sheet instead of typing. The examples below use invented names and figures.

### Choose the company

If you handle more than one company, name it once per chat. Every request in that chat goes there until you name another, and every reply starts with the company name.

:::chat
you: continue in Mehta Traders
pontai: Mehta Traders. This chat is now set to Mehta Traders. Every request here goes to this company until you name another.
:::

### Post a receipt and a sales invoice

:::chat
you: received 25000 from sunrise traders in city bank, on account
pontai: Mehta Traders. Receipt voucher no. 31 posted. City Bank Ltd Dr ₹25,000, Sunrise Traders Cr ₹25,000 (on account). Read back from Tally and verified.
you: sales invoice to sunrise traders, 500 steel containers at 200
pontai: Mehta Traders. Sales invoice no. 212 posted. Sunrise Traders Dr ₹1,18,000. Sales 18% Cr ₹1,00,000, CGST ₹9,000, SGST ₹9,000. Tax worked out from your item master and the party's state. Read back from Tally and verified.
:::

### Ask about balances and ageing

:::chat
you: what does sunrise traders owe us, with ageing?
pontai: Mehta Traders. Sunrise Traders owes ₹2,78,700. 0 to 30 days ₹1,42,000. 31 to 60 days ₹86,500. 61 to 90 days ₹38,200. 91 to 180 days ₹12,000. Oldest bill: 96 days.
:::

### When a name does not match

Every ledger and item name must match Tally exactly. If it does not, nothing is posted and you get the closest matches.

:::chat
you: payment 40000 to krishna distributor from city bank
pontai: Mehta Traders. Nothing posted. There is no ledger named "Krishna Distributor". Closest match: Krishna Distributors. Reply with the correct name and I will post it.
:::

### Turn your books into a report

You can ask for full ledger statements, sales and purchase registers, a GST summary or pending purchase orders, and have Claude turn them into a PDF or Excel file. For example: "Give me this year's ledgers of these 5 parties in one PDF." Each closing balance comes straight from Tally.

For bill photos and invoices in more detail, see [How to use Claude for billing](/blogs/how-to-use-claude-for-billing/). For Excel sheets, see [How to import Excel data into Tally without mistakes](/blogs/excel-to-tally/).

## What should you still check yourself?

Claude with PONT AI does the typing, the checking and the read-back, but your books remain your responsibility. Read each reply, because PONT AI posts a checked entry straight away and shows you exactly what was entered. It only stops to ask when something is unclear, such as which of two City Bank Ltd ledgers you meant.

A few honest limits:

- **Past entries are never touched.** PONT AI never edits, cancels or deletes existing vouchers. Corrections stay with you, in Tally.
- **Some entries are not supported yet:** purchase invoices without a purchase order, stock journals, delivery and receipt notes, batch-wise items, creating stock items or price changes, RCM, TDS and TCS, and GST return filing.
- **Coming soon, not available today:** voice notes, PDF bills, and Hindi and Gujarati.
- **Tally must be running** with your company open, and it pauses for a second or two while it answers a request.

For the full list of checks and what happens to your data, read [Is it safe to let AI post entries in Tally?](/blogs/is-ai-safe-for-accounting/) or browse the [FAQs](/faqs/).

## So, can Claude be your AI accountant?

Claude is not a replacement for your accountant or CA, but it can be a very useful AI accountant's assistant. On its own it explains, analyses and drafts. Connected to TallyPrime through PONT AI, it posts checked entries in plain words, answers questions from your real books and builds reports in seconds, while names, tax and totals come from your own Tally masters.

The simplest way to judge it is to watch it work on sample books. Book a demo and we will show you Claude posting and reading back entries in Tally, live.

:::cta
