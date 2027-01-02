# PONT AI site: claims to recheck before launch

Each claim below appears on pontai.gaa-tha.com. In `src/site.mjs` each one is
marked with a `CLAIM` or `CONFIRMED BY TEAM` comment next to the copy. Change
the copy there, then run `node pontai/build.mjs`.

| # | Claim | Where it appears | Status |
|---|---|---|---|
| 1 | "All of it in under 30 seconds" | How it works: timer chip and caption (`how.timerChip`, `how.timerCaption`) | Team says it is measured. Recheck. |
| 2 | "Hosted on AWS in Mumbai, protected by an AWS web application firewall" | Hero trust row ("Hosted on AWS, Mumbai") and Security tile 3 | CONFIRMED BY TEAM 14-Dec-2026. Recheck before launch. |
| 3 | "Independently penetration tested" | Security tile 4 | CONFIRMED BY TEAM 14-Dec-2026. **Add the test date and final wording.** The tile's body line is a placeholder that only restates the title. |
| 4 | "PONT AI is live and running real entries in Tally every day" | Proof section line (`proof.line`) | Team claim. Keep it free of absolutes like "without any errors": the read-back check exists to catch problems, so "every entry verified" is the stronger, safer line. |
| 5 | "Set up in one day, about 4 to 5 hours" | Set-up section heading and sub, FAQ 12 | Recheck. |
| 6 | Demo length: "Book a 20-minute demo" | Final call to action (`cta.sub`) | Confirm the length. |
| 7 | First month free, prices for 3 months, 6 months and 1 year, a one-time setup cost of ₹25,000, customisation charged on actuals, and the Claude account not included | Pricing section, FAQ, `llms.txt`, brochure (`pricing` in `src/site.mjs`) | Given by the team 2-Jan-2027. Confirm GST is extra on the setup cost, and when the setup cost is paid. Confirm the Claude line. |
| 8 | Some features start from the 3 month or 6 month plan (approval before posting, client limits, TDS data, e-way bill details) | Features, FAQ, guides | The pricing section no longer lists features per plan (31-Dec-2026). Confirm these limits still apply. |
| 9 | Unlike the sheet: four team roles, up to 1,000 lines, and "never edits" old entries. The sheet says two roles, 500 rows for bulk upload, and same-day correction when an Admin allows it | Features, Security, FAQ | Team to confirm which is right. |
| 10 | Brochure only: LR copies, profit, stock left, best sellers, bank and TDS matching, "120+ bills in one go" in minutes, and the "Made for you" examples | Brochure pages 4, 7, 8 and 11 (`tools/make-brochure.mjs`) | Given by the team. The website's feature list doesn't mention most of them. Confirm each can be shown in a demo. |

## Also worth a look

- **Example figures.** Every name and figure in the illustrations is invented
  (ageing amounts, voucher numbers, the `PA-7KX2M9QD` reference format,
  the Patel Pharma purchase invoice in the problem section, the Mehta Traders
  sales invoice in the final card). Only the names allowed by the brief are used.
- **Roles illustration.** The brief does not say how Super Admin differs from
  Admin, so both read "Sees everyone's activity". Reword once confirmed.
- **FAQ heading.** "Questions, answered." was not in the brief.

## Blog posts and FAQs

The 12 posts in `content/blogs/` and the questions in `src/faqs.mjs` repeat
the claims above (including "under 30 seconds", AWS Mumbai and the one-day
setup), so a change above means a search across those files too
(`grep -rn "30 seconds" pontai/content pontai/src`). A few statements go
slightly beyond the landing page and are worth a look:

| Statement | Where | Why it needs a look |
|---|---|---|
| E-invoices and e-way bills "aren't on PONT AI's list of supported entries" | `how-to-automate-billing.md` (FAQ and limits list) | The landing page doesn't mention them either way. Confirm, or say what is supported |
| Excel and CSV rows are checked against the client's masters, with duplicates blocked | `excel-to-tally.md`, `automate-tally-for-ca-firms.md`, FAQ `excel-import` | Inferred from "checked import" on the landing page |
| Exact reply wording in the `:::chat` examples | every post | The behaviour matches the landing page; the wording of each reply is illustrative, not copied from the product |
| "Works with every Claude plan" | FAQ `why-claude`, Claude posts | Same claim as the landing page; Anthropic can change its plans |
| Each request stays in the company named in that chat | `how-to-optimize-tally.md`, `automate-tally-for-ca-firms.md` | Taken from the multi-company copy on the landing page |
| "Keep item prices current in Tally" so the rate check works well | `how-to-optimize-tally.md`, `how-to-improve-billing-system.md` | Advice built on the rate warning on the landing page |
