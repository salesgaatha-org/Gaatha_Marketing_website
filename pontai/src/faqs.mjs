/**
 * PONT AI FAQ page (pontai.gaa-tha.com/faqs/): every question and answer.
 *
 * Same house rules as src/site.mjs: only facts that site.mjs already states,
 * prices only through the landing page's answer, no em dashes, invented example names only. Questions marked
 * `landing` reuse the landing page's answer word for word, so the two never
 * drift apart. Each question gets a stable anchor (#q-...) built from `id`,
 * so links to a single answer keep working: change the wording, keep the id.
 */
import { faq as landingFaq, contact } from './site.mjs';

const landing = (q) => {
  const hit = landingFaq.items.find(([lq]) => lq === q);
  if (!hit) throw new Error(`FAQ not found on the landing page: ${q}`);
  return hit[1];
};

export const faqPage = {
  url: 'https://pontai.gaa-tha.com/faqs/',
  title: 'PONT AI FAQs: Tally automation, AI accounting and billing questions',
  description: 'Answers about automating Tally with AI: posting entries from plain words and bill photos, GST, Claude and ChatGPT, data safety, teams, setup and limits.',
  kicker: 'FAQs',
  h1: 'Every question about PONT AI, answered.',
  sub: 'How to automate Tally entries, billing and accounting with Claude, what PONT AI checks, where your data lives, and what it can\'t do yet.',
  searchLabel: 'Search the questions',
  searchPlaceholder: 'Try "GST", "photo", "ChatGPT" or "safe"',
  countOne: 'question',
  countMany: 'questions',
  noResults: 'No question matches that yet. Ask us directly and we\'ll answer.',
  allLabel: 'All topics',
  copyLink: 'Copy link to this answer',
  copied: 'Link copied',
  stillTitle: 'Still have a question?',
  stillBody: 'Ask the team that builds PONT AI, or book a demo and see it post an entry on sample books.',
  guidesTitle: 'Guides worth reading next',
};

export const faqGroups = [
  {
    id: 'about', icon: 'info', title: 'About PONT AI',
    items: [
      { id: 'what-is-pont-ai', q: 'What is PONT AI?', a: 'PONT AI connects TallyPrime to Claude. You type an entry in plain words or snap a photo of a bill, and PONT AI checks it against your own books, posts it into Tally and reads it back to you to verify it.' },
      { id: 'who-is-it-for', q: 'Who is PONT AI for?', a: 'Anyone who keys entries into TallyPrime: business owners with one company, owners and accountants with several companies, CAs with many clients, accounting firms with teams, and consultancy and bookkeeping firms.' },
      { id: 'what-can-it-do', q: 'What can PONT AI do in Tally?', a: 'It posts receipts, payments, contra and journal entries, sales invoices with GST, credit notes, sales and purchase orders, purchase invoices against a purchase order, debit notes, and new customers and suppliers. It also answers questions from your books: balances, ledgers, outstanding with ageing, registers and a GST summary.' },
      { id: 'replace-accountant', q: 'Does PONT AI replace my accountant?', a: 'No. PONT AI does the typing, the checking and the double-checking. Judgement, review, corrections to old entries and filing stay with you and your accountant.' },
      { id: 'phone', q: 'Can I use PONT AI from my phone?', a: 'Yes. Ask for balances, statements and entries from your phone through Claude\'s mobile app. Tally keeps running on your office computer or server, and PONT AI does the work there.' },
      { id: 'who-makes-it', q: 'Who makes PONT AI? Is it made by Tally or Anthropic?', a: 'PONT AI is a product of gaa-tha (Gaatha Global Marketing Private Limited, Gujarat, India). It is an independent product and is not affiliated with or endorsed by Tally Solutions or Anthropic.' },
    ],
  },
  {
    id: 'automation', icon: 'zap', title: 'Automating Tally and accounting',
    items: [
      { id: 'automate-tally-entries', q: 'How do I automate data entry in Tally?', a: 'With PONT AI, you say the entry the way you would tell your accountant, for example "cash deposit 5 lakh city bank", or attach a bill photo or an Excel sheet in Claude. PONT AI matches every name to your Tally masters, posts the voucher and reads it back to confirm it.' },
      { id: 'can-ai-post-in-tally', q: 'Can AI make entries in Tally directly?', a: 'Yes, with PONT AI. Type the entry or attach the bill in Claude, and PONT AI checks it against your books, posts it into TallyPrime and reads it back line by line, so nothing goes into your books unchecked.' },
      { id: 'how-fast', q: 'How long does one entry take?', a: 'From your request in Claude to a posted and verified entry, all of it takes under 30 seconds.' },
      { id: 'shorthand', q: 'Do I have to type in a fixed format?', a: 'No. Plain English and shorthand are welcome, including Indian number formats like "5lac" and "2.5 cr". If something is unclear, like which of four HDFC ledgers you meant, PONT AI asks before it posts.' },
      { id: 'excel-import', q: 'Can I import an Excel sheet into Tally with PONT AI?', a: 'Yes. Attach an Excel or CSV sheet in Claude, or use the PONT AI desktop app\'s checked import. Names must match your Tally masters exactly, and the same document is never entered twice.' },
      { id: 'reports', q: 'Can I ask questions about my books instead of exporting reports?', a: 'Yes. Ask for ledger balances and full statements for any period, receivables and payables with ageing from 0 to 30 up to over 180 days, sales and purchase registers, a GST summary or pending purchase orders. Answers come straight from your Tally books.' },
      { id: 'pdf-excel-reports', q: 'Can it give me a ledger as a PDF or Excel file?', a: 'Yes. Claude can turn any answer into a PDF or Excel file. One example: five parties\' full-year ledgers in a single PDF, with every closing balance matching Tally to the paisa.' },
      { id: 'direct-post', q: 'Does it post straight away, or ask me to approve?', a: landing('Does it post straight away, or ask me to approve?') },
      { id: 'tally-open', q: 'Does Tally need to be open?', a: landing('Does Tally need to be open?') },
      { id: 'tally-slow', q: 'Does Tally slow down while PONT AI works?', a: landing('Does Tally slow down while PONT AI works?') },
    ],
  },
  {
    id: 'billing', icon: 'receipt', title: 'Billing, GST and invoices',
    items: [
      { id: 'automate-billing', q: 'How do I automate billing in Tally?', a: 'Tell PONT AI the sale in a sentence, with the party, items, quantities and rates, and it posts the sales invoice with GST worked out from your own masters. For purchases, snap a photo of the supplier\'s bill and it posts the purchase order and purchase invoice.' },
      { id: 'gst-calculation', q: 'Does PONT AI calculate GST automatically?', a: 'Yes. Tax and totals are recalculated from your own Tally masters, not taken from the AI. CGST and SGST or IGST is worked out from your state and the party\'s state.' },
      { id: 'bill-photo', q: 'Can I post a purchase bill from a photo?', a: 'Yes. Items, quantities, rates and GST are read from the photo, then posted as a purchase order and purchase invoice, with the supplier\'s invoice number and date. PONT AI also flags differences it finds, such as a previous balance on the bill that doesn\'t match Tally.' },
      { id: 'duplicate-bill', q: 'What if the same bill gets sent twice?', a: landing('What if the same bill gets sent twice?') },
      { id: 'wrong-gstin', q: 'What if a bill is made out to the wrong GSTIN?', a: 'It is refused. A bill made out to a GSTIN that isn\'t yours is not posted.' },
      { id: 'rate-check', q: 'Will it warn me if a rate looks wrong?', a: 'Yes. Rates are compared with the item\'s price in Tally, and you get a warning when they are far off.' },
      { id: 'new-party', q: 'Can it create a new customer or supplier?', a: 'Yes, with GSTIN, registration type and state, so GST on their invoices is worked out correctly from the start.' },
      { id: 'returns', q: 'Can it post sales returns and purchase returns?', a: 'Yes. Credit notes (sales returns) with items, and debit notes (purchase returns) against a purchase invoice.' },
      { id: 'long-invoices', q: 'How many lines can one invoice have?', a: 'Up to 1,000 item lines in one voucher.' },
      { id: 'service-invoices', q: 'Does it work for service businesses with no stock?', a: 'Yes. Service businesses can post professional fees with GST and no stock items, for example a ₹40,000 fee with CGST 9% and SGST 9%.' },
    ],
  },
  {
    id: 'ai', icon: 'message-square', title: 'Claude, ChatGPT and AI',
    items: [
      { id: 'claude-for-accounting', q: 'How can I use Claude for accounting?', a: 'Add PONT AI to Claude. Then type entries in plain words, attach bill photos or Excel sheets, and ask for balances, ledgers and outstanding with ageing, on the web, desktop or phone. PONT AI checks each entry against your books, posts it into TallyPrime and reads it back.' },
      { id: 'chatgpt-tally', q: 'Can I use ChatGPT with PONT AI or Tally?', a: 'PONT AI works with Claude, not ChatGPT. Add PONT AI to Claude, and every entry you type or snap is checked against your own Tally masters, posted into TallyPrime and read back to you.' },
      { id: 'why-claude', q: 'Why does PONT AI use Claude?', a: 'PONT AI is built for Claude and works on every Claude plan. You keep working in Claude on the web, desktop or phone, and PONT AI does the posting and checking in Tally.' },
      { id: 'claude-plan', q: 'Which Claude plan do I need?', a: landing('Which Claude plan do I need?') },
      { id: 'what-claude-sees', q: 'What does Claude see of my books?', a: 'Your request, the files you attach and the answers PONT AI sends back, under your own Claude account and Anthropic\'s terms. Your Tally data itself stays on your computer.' },
      { id: 'ai-mistakes', q: 'Will AI mess up my books?', a: landing('Will AI mess up my books?') },
      { id: 'numbers-from-tally', q: 'Where do the numbers in an entry come from?', a: 'From Tally, not from the AI. Tax and totals are recalculated from your own masters, and debits must equal credits before anything is posted.' },
    ],
  },
  {
    id: 'security', icon: 'shield-check', title: 'Safety, data and security',
    items: [
      { id: 'data-safe', q: 'Is my Tally data safe?', a: landing('Is my Tally data safe?') },
      { id: 'where-hosted', q: 'Where is the PONT AI cloud hosted?', a: 'On Amazon Web Services in Mumbai, India, protected by an AWS web application firewall. It stores no Tally data.' },
      { id: 'open-ports', q: 'Do I need to open a port on my network?', a: 'No. Nothing on your network is opened to the internet, and Tally stays on your own network.' },
      { id: 'edit-delete', q: 'Can it edit or delete old entries?', a: landing('Can it edit or delete old entries?') },
      { id: 'activity-log', q: 'Can I see who entered what?', a: 'Yes. Every request and entry is recorded on your machine in a tamper-proof, hash-linked log: who asked, when, what was posted and the result.' },
      { id: 'connection-drops', q: 'What happens if the internet drops in the middle of an entry?', a: 'The same request is never posted twice, even if the connection drops. Every entry carries a unique reference.' },
      { id: 'sign-in', q: 'How do I sign in? Does it ask for my password?', a: 'You connect Claude with your PONT AI account. No tool ever asks for a password, and all traffic runs over HTTPS.' },
      { id: 'client-separation', q: 'Are different companies\' records kept apart?', a: 'Yes. Each company\'s records are kept apart, and tested for cross-company leaks on every release.' },
    ],
  },
  {
    id: 'teams', icon: 'users', title: 'Teams, CAs and multi-company',
    items: [
      { id: 'many-companies', q: 'I handle many companies. How do I stop entries landing in the wrong one?', a: landing('I handle many companies. How do I stop entries landing in the wrong one?') },
      { id: 'ca-clients', q: 'Can a CA firm use one chat for many clients?', a: 'Yes. Work across every client from one chat. Each request is locked to the client you name and checked against that client\'s own books, and the same party name in two companies is always kept apart.' },
      { id: 'team-roles', q: 'Can my team use it?', a: landing('Can my team use it?') },
      { id: 'staff-management', q: 'How do I add or remove staff?', a: 'Add, disable and reset staff in the PONT AI desktop app.' },
      { id: 'client-limits', q: 'Can I limit a staff member to certain clients?', a: 'Not yet. Limiting each staff member to chosen clients is coming soon.' },
    ],
  },
  {
    id: 'setup', icon: 'settings', title: 'Setup and requirements',
    items: [
      { id: 'requirements', q: 'What do I need to use PONT AI?', a: 'TallyPrime running on Windows, an internet connection on the Tally computer and a Claude account. Tell us your Tally version and we\'ll confirm it before setup.' },
      { id: 'price', q: 'How much does PONT AI cost?', a: landing('How much does PONT AI cost?') },
      { id: 'setup-time', q: 'How long does setup take?', a: landing('How long does setup take?') },
      { id: 'setup-steps', q: 'What happens during setup?', a: 'Our team does it with you: we create your PONT AI account, install PONT AI on your Tally computer or server along with the desktop app, then add PONT AI to Claude and check that it can reach Tally.' },
      { id: 'versions', q: 'Which Tally versions are supported?', a: landing('Which Tally versions are supported?') },
      { id: 'server-rdp', q: 'Does it work with Tally on a server and Remote Desktop?', a: landing('Does it work with Tally on a server and Remote Desktop?') },
      { id: 'demo', q: 'How do I see PONT AI working?', a: `Book a demo and we'll show PONT AI working on sample books, live. Write to ${contact.email} or call ${contact.phones[0].label}.` },
    ],
  },
  {
    id: 'limits', icon: 'list-checks', title: 'Limits and what\'s coming',
    items: [
      { id: 'cant-do', q: 'What can\'t it do yet?', a: landing('What can\'t it do yet?') },
      { id: 'languages', q: 'Does it work in Hindi or Gujarati?', a: 'Yes. You can ask in English, Hindi, Gujarati and other languages, with shorthand and Indian number formats.' },
      { id: 'pdf-voice', q: 'Can I send a PDF bill or a voice note?', a: 'PDFs, yes: bank statements, and supplier bills against a purchase order. You can also send typed requests, photos of bills, and Excel or CSV sheets. Voice notes are coming soon.' },
      { id: 'purchase-without-po', q: 'Can it post a purchase invoice without a purchase order?', a: 'Not yet. Purchase invoices are posted against a purchase order. When you send a bill photo, PONT AI posts the purchase order and the purchase invoice together.' },
    ],
  },
];
