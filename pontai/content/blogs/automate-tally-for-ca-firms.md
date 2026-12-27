---
title: How CA and accounting firms can automate client entries in Tally
description: CA firm automation for Tally with PONT AI: post client entries from Claude into the right company, with refusals when unclear, roles and activity history.
category: Accounting automation
keywords: CA firm automation, automate client entries tally, bookkeeping firm tally automation, accounting firm AI, multi-company tally
date: 2026-12-14
summary: CA and accounting firms can automate client entries in Tally with PONT AI. Name the client company once in a Claude chat, then type entries or attach bills and sheets. PONT AI checks each one against that client's own books, posts it into TallyPrime, reads it back, and refuses any request where the client is unclear.
takeaways:
- With PONT AI, one person can post for many clients from one Claude chat, one named company at a time.
- A request with no company, a name that doesn't match or a company that isn't open is refused.
- Each entry is checked against that client's own masters and read back from Tally after posting.
- Roles and a tamper-proof activity history show who entered what, for which client.
- RCM, TCS and filing returns stay with the firm.
related: how-to-automate-accounting, excel-to-tally, is-ai-safe-for-accounting
faq:
- q: Can one person post entries for many clients in Tally using AI?
  a: Yes, with PONT AI. You name the client company once in a Claude chat, and every request in that chat is checked against that client's books and posted there until you name another company.
- q: How does PONT AI stop entries going into the wrong client's company?
  a: A request with no company named, a company name that does not exactly match, or a company that is not open in Tally is refused, and nothing is posted. Every reply starts with the company name.
- q: Can I control what my staff can do?
  a: Yes. There are two roles, Admin and Team member. Team members make entries but don't see balances or reports, and Admins see everyone's activity. From the 3 month plan, each staff member can be limited to chosen clients.
- q: Does it work if our client companies are on a Tally server used over Remote Desktop?
  a: Yes. PONT AI works with Tally on a server and Remote Desktop. Staff should disconnect their Remote Desktop session rather than sign out, so Tally keeps running.
- q: Can it handle service clients with no stock?
  a: Yes. PONT AI works for service businesses, for example a sales invoice for professional fees with GST and no stock items.
- q: Does PONT AI handle TDS or file GST returns for clients?
  a: It prepares, you file. From the 3 month plan, PONT AI matches TDS and puts the data in order for the return. It also gives you registers and a GST summary per client. TCS and RCM are not supported, and filing stays with the firm.
---
CA and accounting firms can automate client entries in Tally with PONT AI. You name the client company once in a Claude chat, then type entries in plain words or attach bills and Excel sheets. PONT AI checks each one against that client's own books, posts it into TallyPrime and reads it back, and it refuses any request where the client is unclear, so nothing lands in the wrong books.

This guide is for CA firms, bookkeeping firms and consultancies that keep many clients' books in TallyPrime. It covers how PONT AI handles multi-client work, how it keeps clients apart, what your team sees and what stays with the firm.

## Why is client bookkeeping in Tally so slow for CA firms?

Because every entry carries two jobs: the entry itself, and making sure it lands in the right client's books. Staff switch between client companies, look up each client's ledger names and key bills from paper, PDFs and WhatsApp photos, often for many clients in one day.

The pain usually shows up in four places:

- **Company switching.** With many client companies in one Tally installation, every switch is a chance to post in the wrong one.
- **Wrong-company risk.** The same party, say Sunrise Traders, can appear in two clients' books. A receipt posted in the wrong company looks perfectly valid and may not be noticed for weeks.
- **Volume and deadlines.** Bills pile up before GST due dates and quarter ends.
- **Who did what.** With several team members in the same books, it is hard to trace an entry back to the person who made it.

PONT AI is built for exactly this: work across every client from one chat, with each request locked to the client you name.

## How does a CA firm automate client entries with PONT AI?

From your team's side, the routine is short. PONT AI connects TallyPrime to Claude, Anthropic's AI assistant, so it all happens in an ordinary Claude chat on the web, desktop or phone.

1. **Name the client.** Start the chat with "continue in Mehta Traders". Every entry in that chat goes to Mehta Traders until you name another company.
2. **Type the entry or attach the document.** A sentence, a photo of a supplier bill, or an Excel or CSV sheet.
3. **Read the reply.** PONT AI posts a checked entry straight away. Every reply starts with the company name and shows the voucher number, every line, tax and total.
4. **Answer if it asks.** When something is unclear, such as which of several bank ledgers you meant, PONT AI asks before it posts.
5. **Switch client by naming the next one.** "continue in Shah Consulting Services", and carry on.

Here is what happens if someone forgets step 1:

:::chat
you: receipt 25000 from sunrise traders in city bank
pontai: No company has been named in this chat, so nothing was posted. Tell me which company to use, for example "continue in Mehta Traders".
you: continue in Mehta Traders
pontai: Mehta Traders: this chat is now set to Mehta Traders. Every entry will go here until you name another company.
you: receipt 25000 from sunrise traders in city bank on account
pontai: Mehta Traders: Done. Receipt voucher no. 37 posted. City Bank Ltd Dr ₹25,000, Sunrise Traders Cr ₹25,000, on account. Read back from Tally and verified.
:::

## How does PONT AI keep each client's books separate?

Every request is locked to the company you name, and refused when the company is unclear. A request with no company, a name that does not exactly match, or a company that is not open in Tally is refused, and nothing is posted.

- **Checked against that client's own books.** Each request is matched against the named client's ledgers, items and state, so GST is worked out for that client.
- **Same party, two clients, kept apart.** If Sunrise Traders exists in two clients' books, the two are never mixed.
- **Every client walled off.** Each company's records are kept apart. See [security](/#security) for more.
- **Exact names only.** If a ledger or item does not match that client's masters, nothing posts and you get the closest matches.

To keep refusals to a minimum, give client companies clearly different names in Tally, keep GSTIN, registration type and state on each client's parties, and keep the companies you are working on open.

## What does PONT AI check on every client entry?

The same checks run for every client. Tax and totals are recalculated from that client's own masters, rates are compared with the item's price in Tally, and debits must equal credits before anything posts. After saving, every entry is read back from Tally and compared line by line, and any difference is reported plainly, never quietly "fixed".

The same request, document or supplier invoice is never posted twice, which matters when bills arrive from a client more than once. A bill made out to a GSTIN that isn't the client's own is refused. An entry can be corrected on the same day, once an Admin allows it. You see it before and after, and nothing changes until you say yes. Older entries are never touched, and nothing is ever cancelled or deleted. Read more on our [checks](/#checks), or in [is it safe to let AI post entries in Tally](/blogs/is-ai-safe-for-accounting/).

## How does PONT AI help a team of accountants?

PONT AI gives your firm roles and a full history of who entered what.

- **Two roles.** Admin and Team member. Team members make entries but don't see balances or reports, so staff see only what they need. From the 3 month plan you can also create custom roles.
- **Activity you can review.** Admins see everyone's activity. Every request and entry is recorded in a tamper-proof history on your machine: who asked, when, what was posted and the result.
- **Staff in one place.** Add, disable and reset staff in the PONT AI desktop app.
- **Client limits.** From the 3 month plan, each staff member can be limited to chosen clients.

A senior can review a junior's day from the activity history and the client's registers, without asking around.

## What about service clients, Excel files and client reports?

PONT AI works for service businesses as well as traders: professional fees with GST, no stock items.

:::chat
you: continue in Shah Consulting Services
pontai: Shah Consulting Services: this chat is now set to Shah Consulting Services.
you: sales invoice to mehta traders, professional fees 40000 plus gst
pontai: Shah Consulting Services: Done. Sales invoice no. 58 posted. Mehta Traders Dr ₹47,200, Professional fees Cr ₹40,000, CGST 9% ₹3,600, SGST 9% ₹3,600. Read back from Tally and verified.
:::

- **Excel per client.** Name the client, then attach the sheet in Claude, or use the PONT AI desktop app's checked import. See [how to import Excel data into Tally](/blogs/excel-to-tally/).
- **Reports per client.** Ledger statements for any period, receivables and payables with ageing from 0 to 30 up to over 180 days, sales and purchase registers, GST summary and pending purchase orders, as PDF or Excel in Claude. One request can produce several parties' full-year ledgers in a single PDF.
- **Tally on a server.** PONT AI works with Tally on a server used over Remote Desktop. Staff should disconnect rather than sign out, so Tally keeps running.

## What still needs the firm's own judgement?

Classification, compliance and advice stay with the firm. PONT AI does not handle TCS or RCM, change item prices or file GST returns. Voice notes are coming soon.

What changes is where your team's hours go: less time switching companies and keying bills, more time reviewing books and advising clients. Setup is done with the PONT AI team in one working day, about 4 to 5 hours. You need TallyPrime on Windows with the client companies open, internet on the Tally computer and a Claude account. Book a demo and we will show PONT AI working across sample client companies. See also [who PONT AI is for](/#who) and [how to automate accounting](/blogs/how-to-automate-accounting/).

:::cta
