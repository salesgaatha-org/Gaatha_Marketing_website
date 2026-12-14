# PONT AI landing page: claims to recheck before launch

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

## Also worth a look

- **Example figures.** Every name and figure in the illustrations is invented
  (ageing amounts, voucher numbers, the `PA-7KX2M9QD` reference format,
  the Patel Pharma purchase invoice in the problem section, the Mehta Traders
  sales invoice in the final card). Only the names allowed by the brief are used.
- **Roles illustration.** The brief does not say how Super Admin differs from
  Admin, so both read "Sees everyone's activity". Reword once confirmed.
- **FAQ heading.** "Questions, answered." was not in the brief.
