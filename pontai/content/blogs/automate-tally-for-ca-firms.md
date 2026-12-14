---
title: How CA and accounting firms can automate client entries in Tally
description: CA firm automation for Tally: how to automate client entries, avoid wrong-company posting and organise many clients, with roles and an activity log.
category: Accounting automation
keywords: CA firm automation, automate client entries tally, bookkeeping firm tally automation, accounting firm AI, multi-company tally
date: 2026-12-14
summary: CA and accounting firms can automate client entries in Tally by turning bills, sentences and spreadsheets into checked vouchers posted into the right client's company. Start with consistent client names, clean masters per client and clear staff roles. PONT AI adds a company named per chat, refusals when the client is unclear, and an activity log.
takeaways:
- In multi-client work every entry has two jobs: the entry itself, and landing in the right client's books.
- Organise around clients: consistent company names, clean masters per client and one intake channel.
- Any automation should lock each request to a named client and refuse when the client is unclear.
- PONT AI checks every request against the named client's own books and keeps a tamper-proof activity log.
- Compliance work such as TDS, RCM and GST return filing stays with the firm.
related: how-to-automate-accounting, excel-to-tally, is-ai-safe-for-accounting
faq:
- q: Can one person post entries for many clients in Tally using AI?
  a: Yes, with PONT AI. You name the client company once in a Claude chat, and every request in that chat is checked against that client's books and posted there until you name another company.
- q: How does PONT AI stop entries going into the wrong client's company?
  a: A request with no company named, a company name that does not exactly match, or a company that is not open in Tally is refused, and nothing is posted. Every reply starts with the company name.
- q: Can I control what my staff can do?
  a: Yes. Staff get one of four roles: Super Admin, Admin, User or Viewer. Viewers can look but never post, admins see everyone's activity and staff see their own. Limiting each staff member to chosen clients is coming soon.
- q: Does it work if our client companies are on a Tally server used over Remote Desktop?
  a: Yes. The PONT AI agent is installed on the server next to Tally. Staff should disconnect their Remote Desktop session rather than sign out, so Tally keeps running.
- q: Can it handle service clients with no stock?
  a: Yes. It works for service businesses, for example a sales invoice for professional fees with GST and no stock items.
- q: Does PONT AI handle TDS or file GST returns for clients?
  a: No. TDS, TCS, RCM and GST return filing are not supported, so that work stays with the firm. PONT AI can give you registers and a GST summary per client to support it.
---
CA and accounting firms can automate client entries in Tally by turning bills, sentences and spreadsheets into checked vouchers that land in the right client's company, without switching companies by hand. The groundwork is the same with or without software: consistent client company names, clean masters per client, clear staff roles and a record of who posted what. PONT AI builds on that with a company named per chat, refusals when the client is unclear, and a tamper-proof activity log.

This guide is for CA firms, bookkeeping firms and consultancies that keep many clients' books in TallyPrime.

## Why is client bookkeeping in Tally so slow for CA firms?

Multi-client bookkeeping is slow because every entry carries two jobs: the entry itself, and making sure it lands in the right client's books. Staff switch between client companies, look up each client's ledger names, and key bills from paper, PDFs and WhatsApp photos, often for many clients in a single day.

The pain usually shows up in four places:

- **Company switching.** With many client companies in one Tally installation, staff move between them all day. Every switch is a chance to post in the wrong one.
- **Wrong-company risk.** The same party, say Sunrise Traders, can appear in two clients' books. A receipt posted in the wrong company looks perfectly valid and may not be noticed until much later.
- **Volume and deadlines.** Bills pile up before GST due dates and quarter ends, and the client's returns depend on those entries being right.
- **Who did what.** With several team members working in the same books, it is hard to trace an entry back to the person who made it.

## How should a CA or bookkeeping firm organise multi-client work?

Organise around clients, not around people's memory. That means consistent client company names, clean masters per client, one intake channel for documents, and clear roles for who posts and who reviews. These habits pay off whether or not you automate.

1. **Name client companies clearly in Tally.** Avoid near-identical names, so nobody can pick the wrong company by mistake.
2. **Keep a masters checklist per client.** Party GSTIN, registration type and state; GST ledgers; and bank ledgers with distinct names rather than four ledgers that all start with the same bank name.
3. **Give each client one intake channel.** A single shared folder or a single contact person for bills, so documents do not arrive in five places.
4. **Assign clients to staff.** Each team member knows which clients they post for, and a senior reviews.
5. **Post on a rhythm.** Daily or twice a week per client, rather than a pile before returns are due.
6. **Keep a record of activity.** Who posted what, when and for which client.
7. **Review before filing.** A senior checks each client's registers and GST summary before returns are prepared.

## How can a CA firm automate client entries in Tally?

Automate the repetitive posting and the routine reports, and keep the firm's judgement and compliance work with people. Good automation takes a sentence, a bill photo or a spreadsheet, confirms which client it belongs to, checks it against that client's own masters, posts it and verifies it.

Whatever tool you look at, ask four questions:

| Question | Why it matters for a firm |
|---|---|
| Is each request locked to a named client, and refused when the client is unclear? | Prevents the most damaging mistake: a valid entry in the wrong books |
| Are names, tax and totals checked against that client's own masters? | Each client has its own ledgers, parties and state |
| Is every entry verified after posting? | You know what actually went into Tally, not just what was sent |
| Is there a record of who did what? | Seniors can review, and questions get answered quickly |

## How does PONT AI keep each client's books separate?

With PONT AI you name the company once per chat, for example "continue in Mehta Traders", and every request in that chat goes to that company until you name another. Every reply starts with the company name. A request with no company, a name that does not exactly match, or a company that is not open in Tally is refused, and nothing is posted.

PONT AI connects TallyPrime to Claude, Anthropic's AI assistant, so this all happens in an ordinary Claude chat:

:::chat
you: receipt 25000 from sunrise traders in city bank
pontai: No company has been named in this chat, so nothing was posted. Tell me which company to use, for example "continue in Mehta Traders".
you: continue in Mehta Traders
pontai: Mehta Traders: this chat is now set to Mehta Traders. Every entry will go here until you name another company.
you: receipt 25000 from sunrise traders in city bank on account
pontai: Mehta Traders: Done. Receipt voucher no. 37 posted. City Bank Ltd Dr ₹25,000, Sunrise Traders Cr ₹25,000, on account. Read back from Tally and verified.
:::

Separation goes beyond the chat:

- **Client separation on every request.** Each request is checked against the named client's own ledgers, items and state, so GST is worked out for that client.
- **Same party, two clients, kept apart.** If Sunrise Traders exists in two clients' books, the two are never mixed.
- **Every client walled off.** Each company's records are kept apart at the database level and tested for cross-company leaks on every release.
- **Only open companies.** Keep the client companies you are working on open in Tally, because a company that is not open is refused.

### Roles for your team

PONT AI has four roles: Super Admin, Admin, User and Viewer. Viewers can look but never post, which suits someone who only needs balances and reports. Admins see everyone's activity and staff see their own, and you add, disable and reset staff in the PONT AI desktop app. Limiting each staff member to chosen clients is coming soon.

### An activity log you can trust

Every request and entry is recorded on your own machine in a hash-linked, tamper-proof log: who asked, when, what was posted and the result. A senior can review a junior's day without asking around.

## What about service clients, Excel files and client reports?

PONT AI works for service businesses as well as traders: professional fees with GST, no stock items. Excel and CSV files can be brought in per client, and client-wise ledgers, outstanding and registers come back in seconds.

:::chat
you: continue in Shah Consulting Services
pontai: Shah Consulting Services: this chat is now set to Shah Consulting Services.
you: sales invoice to mehta traders, professional fees 40000 plus gst
pontai: Shah Consulting Services: Done. Sales invoice no. 58 posted. Mehta Traders Dr ₹47,200, Professional fees Cr ₹40,000, CGST 9% ₹3,600, SGST 9% ₹3,600. Read back from Tally and verified.
:::

- **Excel per client.** Name the client, then attach the sheet in Claude, or use the desktop app's checked import. Every row is checked against that client's masters. See [how to import Excel data into Tally](/blogs/excel-to-tally/).
- **Reports per client.** Ledger statements for any period, receivables and payables with ageing from 0 to 30 up to over 180 days, sales and purchase registers, GST summary and pending purchase orders, as PDF or Excel in Claude. One request can produce several parties' full-year ledgers in a single PDF.
- **Tally on a server.** The PONT AI agent runs as a small Windows service on the computer or server where Tally runs, and works with Remote Desktop. Staff should disconnect rather than sign out, so Tally keeps running.

PONT AI posts a checked entry straight away and shows exactly what was entered, so build your senior review around the activity log and the registers. It never edits, cancels or deletes past vouchers, so corrections stay with your team, in Tally. For more on the checks, read [is it safe to let AI post entries in Tally](/blogs/is-ai-safe-for-accounting/).

## What still needs the firm's own judgement?

Classification, compliance and advice stay with the firm. PONT AI does not handle TDS, TCS or RCM, does not file GST returns, and does not post purchase invoices without a purchase order, stock journals, delivery and receipt notes or batch-wise items. Those gaps are where your professional work sits anyway.

What changes is where your team's hours go. Less time switching companies and keying bills, more time reviewing books and advising clients. Setup is done with the PONT AI team in one working day, about 4 to 5 hours. If your firm keeps many clients in TallyPrime, book a demo and we will show PONT AI working across sample client companies. See also [who PONT AI is for](/#who).

:::cta
