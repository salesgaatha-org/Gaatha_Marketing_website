/**
 * PONT AI landing page: every word on the page lives here.
 *
 * Edit claims and copy in this file, then run `node pontai/build.mjs`
 * (the GitHub Actions deploy also runs it). Components never hold copy.
 *
 * Inline markup understood by the build:
 *   [[words]]  teal marker highlight (sweeps in on scroll)
 *   {{words}}  warn red emphasis (problem section only)
 *
 * House rules (from the brief): prices only in `pricing` below, no em dashes, Indian number
 * formatting, invented names only (see DEMO_NAMES), no real screenshots.
 * Claims the team must recheck before launch are tagged CLAIM and listed in
 * pontai/CLAIMS.md.
 */

export const DEMO_NAMES = [
  'ABC International Pvt Ltd', 'Sunrise Traders', 'Krishna Distributors', 'Mehta Traders',
  'Patel Pharma Distributors', 'Shah Consulting Services', 'City Bank Ltd',
];

export const meta = {
  url: 'https://pontai.gaa-tha.com/',
  title: 'PONT AI | Tally entries from plain words and bill photos',
  description: 'PONT AI connects TallyPrime to Claude. Type an entry in plain words or snap a photo of a bill. It checks it against your books, posts it into Tally and reads it back.',
  ogImage: 'https://pontai.gaa-tha.com/og.png',
  ogImageAlt: 'PONT AI logo with the line: Type it. Snap it. Tally\'s done.',
  themeColor: '#08313A',
  appName: 'PONT AI',
  appCategory: 'BusinessApplication',
  operatingSystem: 'Windows',
  publisher: 'Gaatha Global Marketing Private Limited',
  publisherUrl: 'https://gaa-tha.com',
};

export const contact = {
  email: 'it@gaa-tha.com',
  demoMailto: 'mailto:it@gaa-tha.com?subject=PONT%20AI%20demo%20request',
  phones: [
    { label: '+91 77818 18981', href: 'tel:+917781818981' },
    { label: '+91 97372 80309', href: 'tel:+919737280309' },
  ],
};

/* Optional media. Flip a flag to true once the file is in pontai/media/,
   then rebuild. Kept as flags so the page never requests a missing file. */
export const media = {
  // TODO(media): add pontai/media/pont-ai-film.mp4 and set film: true.
  film: false,
  filmSrc: '/media/pont-ai-film.mp4',
  // TODO(media): add an 8 second muted teaser and set teaser: true.
  teaser: false,
  teaserSrc: '/media/pont-ai-teaser.mp4',
  // TODO(media): add a poster frame (1280x720 jpg) and set poster: true.
  poster: false,
  posterSrc: '/media/pont-ai-film-poster.jpg',
};

export const ui = {
  skip: 'Skip to content',
  bookDemo: 'Book a demo',
  watchFilm: 'Watch the film',
  menu: 'Menu',
  closeMenu: 'Close menu',
  close: 'Close',
  call: 'Call us',
  homeLabel: 'PONT AI home',
  filmTitle: 'PONT AI film',
  filmComingSoon: 'The film is on its way. Book a demo and we\'ll show you PONT AI working live.',
  verified: 'Verified',
  comingSoon: 'Coming soon',
  mainNav: 'Main',
  mobileNav: 'Mobile',
  featuresTabs: 'Features',
  whoTabs: 'Who it\'s for',
  // Small labels inside the code-built illustrations.
  labels: {
    ref: 'Ref', party: 'Party', ledger: 'Ledger', item: 'Item', qty: 'Qty', rate: 'Rate', amount: 'Amount',
    total: 'Total', taxInvoice: 'Tax invoice', billTo: 'Bill to', step: 'Step', sales: 'Sales', to: 'To', pdf: 'PDF',
    hsn: 'HSN',
  },
};

export const nav = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'Who it\'s for', href: '#who' },
  { label: 'Security', href: '#security' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
  { label: 'Blogs', href: '/blogs/' },
];

/* Header links on the blog and FAQ pages, which lead back to the landing page. */
export const navContent = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Features', href: '/#features' },
  { label: 'Security', href: '/#security' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Blogs', href: '/blogs/' },
  { label: 'FAQs', href: '/faqs/' },
];

/* ---------------------------------------------------------------- 5.1 Hero */
export const hero = {
  eyebrow: 'Now live for TallyPrime',
  h1: 'Type it. Snap it. Tally\'s done.',
  sub: 'PONT AI connects TallyPrime to Claude. Type an entry in plain words or snap a photo of a bill. PONT AI checks it against your own books, posts it into Tally and reads it back to you.',
  trust: [
    { icon: 'hard-drive', text: 'Your Tally data stays on your computer' },
    // CLAIM: CONFIRMED BY TEAM 14-Dec-2026, recheck before launch
    { icon: 'server', text: 'Hosted on AWS, Mumbai' },
    { icon: 'shield-check', text: 'Every entry verified after posting' },
  ],
  chat: {
    title: 'New chat',
    company: 'ABC International Pvt Ltd',
    prompt: 'cash deposit 5 lakh city bank',
    placeholder: 'Type an entry or attach a bill',
    attachLabel: 'Attach a file',
    sendLabel: 'Send',
    reply: [
      'Done. [[Contra voucher no. 4]] posted in ABC International Pvt Ltd.',
      'City Bank Ltd Dr ₹5,00,000, Cash Cr ₹5,00,000.',
      'Read back from Tally and [[verified]].',
    ],
  },
  voucher: {
    type: 'Contra',
    number: 'No. 4',
    date: '14 Dec 2026',
    company: 'ABC International Pvt Ltd',
    lines: [
      { ledger: 'City Bank Ltd', side: 'Dr', amount: '5,00,000' },
      { ledger: 'Cash', side: 'Cr', amount: '5,00,000' },
    ],
    totalLabel: 'Total',
    total: '₹5,00,000',
    ref: 'PA-7KX2M9QD',
  },
};

/* ------------------------------------------------------------- 5.2 Problem */
export const problem = {
  kicker: 'The problem',
  h2: 'Still typing every entry {{by hand}}?',
  steps: [
    {
      label: 'Entry 1 of 2',
      caption: 'One cash deposit in Tally: open the voucher, find the bank ledger, select cash, type the amount, count the notes, check the total, save.',
      seconds: 64, // shows as 1:04
      card: {
        title: 'Contra voucher',
        fields: [
          ['Voucher', 'Contra'],
          ['Account', 'City Bank Ltd'],
          ['Particulars', 'Cash'],
          ['Amount', '₹5,00,000'],
          ['Notes', '₹500 × 800 = ₹4,00,000'],
          ['', '₹200 × 500 = ₹1,00,000'],
          ['Total', '₹5,00,000'],
        ],
        save: 'Save',
      },
    },
    {
      label: 'Entry 2 of 2',
      caption: 'One purchase invoice: create the item, enter HSN, set GST, pick party and ledger, type quantity and rate, add CGST and SGST, check every total.',
      seconds: 90, // shows as 1:30
      card: {
        title: 'Purchase invoice',
        fields: [
          ['Item', 'Liquid Glucose (new)'],
          ['HSN', '1702'],
          ['GST', '5%'],
          ['Party', 'Patel Pharma Distributors'],
          ['Qty × Rate', '1,000 kg × ₹47'],
          ['CGST / SGST', '₹1,175 + ₹1,175'],
          ['Total', '₹49,350'],
        ],
        save: 'Save',
      },
    },
  ],
  statement: 'A minute or more. For every single entry.',
  big: 'It\'s not just time. It\'s {{effort}}.',
  small: 'Every minute on that clock is someone\'s full attention, typing field by field from paper, PDFs and WhatsApp photos. And every question means digging through menus and exporting reports.',
  timerLabel: 'Time taken',
};

/* -------------------------------------------------------------- 5.3 Answer */
export const answer = {
  h2: 'What if you could just say it?',
  sub: 'PONT AI is the bridge between Tally and Claude. Say it the way you\'d tell your accountant. PONT AI does the typing, the checking and the double-checking.',
  cards: [
    { icon: 'keyboard', title: 'Type it.', prompt: '"cash deposit 5 lakh city bank"', body: 'One sentence, posted and verified.', result: 'Contra posted and verified' },
    { icon: 'camera', title: 'Snap it.', prompt: 'Photo of a supplier bill', body: 'Items, quantities, rates and GST read from the bill, then posted as a purchase order and purchase invoice.', result: 'Purchase order and purchase invoice' },
    { icon: 'message-circle-question', title: 'Ask it.', prompt: '"What does Sunrise Traders owe us, with ageing?"', body: 'Answers come straight from your books.', ask: 'What does Sunrise Traders owe us, with ageing?' },
  ],
  // Mini ageing chart on the "Ask it" card (illustrative, invented figures).
  ageing: [
    { label: '0 to 30', value: 1.42, text: '₹1,42,000' },
    { label: '31 to 60', value: 0.86, text: '₹86,500' },
    { label: '61 to 90', value: 0.38, text: '₹38,200' },
    { label: '90+', value: 0.12, text: '₹12,000' },
  ],
};

/* The invented supplier bill used by the Snap it card and the checks. */
export const billPhoto = {
  supplier: 'Krishna Distributors',
  billTo: 'ABC International Pvt Ltd',
  invoice: 'KD/26-27/1187',
  date: '12 Dec 2026',
  item: 'Liquid Glucose',
  hsn: '1702',
  qty: '13,500 kg',
  rate: '₹47',
  amount: '₹6,34,500',
  taxLabel: 'IGST 5%',
  tax: '₹31,725',
  total: '₹6,66,225',
  alt: 'An illustrated supplier bill from Krishna Distributors for 13,500 kg of Liquid Glucose at ₹47, IGST 5%, total ₹6,66,225',
};

/* ------------------------------------------------- 5.4 How it works (dark) */
export const how = {
  kicker: 'How it works',
  h2: 'Your words cross the bridge. Your books stay home.',
  nodes: [
    { icon: 'message-square', title: 'Claude.', body: 'You type a request or attach a bill, a photo or an Excel sheet, in Claude on the web, desktop or phone.' },
    { icon: 'cloud', title: 'PONT AI cloud.', body: 'Checks who you are, your role and your licence, then passes the request to your office. It stores no Tally data.' },
    { icon: 'monitor', title: 'PONT AI agent.', body: 'A small Windows service on the computer or server where Tally runs. It does all the checking and posting, right there on your machine.' },
    { icon: 'file-text', title: 'TallyPrime.', body: 'The entry is posted, read back line by line, and the result goes back to Claude: voucher number, every line, tax, total and a reference.' },
  ],
  outLabel: 'Request',
  backLabel: 'Verified result',
  // CLAIM: "under 30 seconds", team says it is measured. Recheck before launch.
  timerChip: 'under 30 seconds',
  timerCaption: 'All of it in under 30 seconds.',
  note: 'The agent connects outward over an encrypted connection. No port is opened on your network.',
};

/* ------------------------------------------------------ 5.5 Features */
export const features = {
  h2: 'Everything you key in today. In one sentence.',
  tabs: [
    {
      id: 'entries', icon: 'receipt', label: 'Entries',
      items: [
        'Receipts, payments, contra and journal entries, against a bill, as a new reference, as an advance or on account',
        'Sales invoices with items, with GST worked out automatically',
        'Credit notes (sales returns) with items',
        'Sales orders and purchase orders, delivery notes and goods receipts (GRN)',
        'Purchase invoices against a purchase order, with the supplier\'s invoice number and date',
        'Debit notes (purchase returns) against a purchase invoice',
        'New customers and suppliers, with GSTIN, registration type and state',
        'Long vouchers: up to 1,000 item lines in one voucher',
      ],
    },
    {
      id: 'inputs', icon: 'inbox', label: 'Inputs',
      items: [
        'Typed requests in English, Hindi, Gujarati and more, shorthand and Indian number formats welcome ("5lac", "2.5 cr")',
        'Photos of bills and invoices, and bank statements in PDF or Excel',
        'Excel and CSV sheets, in Claude or through the PONT AI desktop app\'s checked import',
      ],
      soon: [
        { icon: 'mic', label: 'Voice notes' },
      ],
    },
    {
      id: 'answers', icon: 'chart-column', label: 'Answers from your books',
      items: [
        'Ledger balances and full ledger statements for any period',
        'Outstanding receivables and payables with ageing (0 to 30 up to over 180 days)',
        'Sales and purchase registers, GST summary',
        'Pending purchase orders and pending quantities',
        'Find any ledger, item or voucher and open it in full',
        'Turn any of it into a PDF or Excel in Claude (example: "5 parties\' full-year ledgers in one PDF, every closing balance matching Tally to the paisa")',
      ],
    },
  ],
};

/* ---------------------------------------- 5.6 Checked before. Verified after. */
export const checks = {
  h2: 'Built so AI can\'t mess up your books.',
  // The first six orbit the voucher; `target` names the part of the voucher
  // each one points at.
  items: [
    { target: 'ledger', title: 'Exact names only.', body: 'Every ledger, item, godown and voucher type must match Tally exactly. If not, nothing is posted, and you get the closest matches to choose from.' },
    { target: 'gst', title: 'Numbers from Tally, not from the AI.', body: 'Tax and totals are recalculated from your own masters. CGST and SGST or IGST is worked out from your state and the party\'s state.' },
    { target: 'rate', title: 'Rate check.', body: 'Rates are compared with the item\'s price in Tally, with a warning when they are far off.' },
    { target: 'total', title: 'Debits equal credits.', body: 'Always, before anything is posted.' },
    { target: 'readback', title: 'Read-back after saving.', body: 'Every entry is read back from Tally and compared line by line. If anything differs, you are told plainly. It is never quietly "fixed".' },
    { target: 'ref', title: 'No duplicates.', body: 'The same request is never posted twice, even if the connection drops. The same document or the same supplier invoice is never entered twice.' },
  ],
  more: [
    { icon: 'badge-check', title: 'Wrong-GSTIN guard.', body: 'A bill made out to a GSTIN that isn\'t yours is refused.' },
    { icon: 'lock', title: 'Past entries are never touched.', body: 'PONT AI never edits, cancels or deletes existing vouchers. Changes to old entries stay in your hands, in Tally.' },
  ],
  note: 'When something is unclear, like which of four HDFC ledgers you meant, PONT AI asks before it posts.',
  voucher: {
    type: 'Purchase',
    number: 'No. 118',
    date: '12 Dec 2026',
    party: 'Krishna Distributors',
    supplierInvoice: 'Supplier inv. KD/26-27/1187',
    ledger: 'Purchase 5% IGST',
    item: 'Liquid Glucose',
    qty: '13,500 kg',
    rate: '₹47',
    amount: '6,34,500',
    taxLabel: 'IGST 5%',
    tax: '31,725',
    totalLabel: 'Total',
    total: '₹6,66,225',
    drcr: 'Dr ₹6,66,225 = Cr ₹6,66,225',
    ref: 'PA-7KX2M9QD',
    readback: 'Read back from Tally: 4 of 4 lines match',
  },
};

/* ----------------------------------------------------------- 5.7 Who it's for */
export const who = {
  h2: 'One product. Every kind of Tally user.',
  tabs: [
    {
      id: 'owners', icon: 'store', label: 'Business owners', sub: 'one company',
      pain: 'Every bill typed by hand. Every "how much does he owe us?" waits for the accountant.',
      fit: 'One company, so you never have to name it. Say it or snap it, and it\'s in your books.',
      bullets: ['Entries from a sentence or a photo', 'Balances and statements on demand', 'Every entry verified', 'Ask from your phone through Claude\'s mobile app'],
      illo: 'phone',
    },
    {
      id: 'multi', icon: 'building-2', label: 'Multi-company owners and accountants', sub: '',
      pain: 'Switching companies by hand, and the fear of posting into the wrong one.',
      fit: 'Name the company once, like "continue in Mehta Traders", and every command in that chat goes there until you name another. Every reply starts with the company name.',
      bullets: ['A request with no company is refused', 'A name that doesn\'t exactly match is refused', 'A company that isn\'t open in Tally is refused', 'The same party name in two companies is always kept apart'],
      illo: 'switcher',
    },
    {
      id: 'cas', icon: 'briefcase', label: 'CAs with many clients', sub: '',
      pain: 'Keying entries for dozens of clients in one Tally installation, one company switch at a time.',
      fit: 'Work across every client from one chat. Each request is locked to the client you name, checked against that client\'s own books.',
      bullets: ['Client separation on every single request', 'Client-wise ledgers, outstanding and registers in seconds', 'Excel import per client', 'Full activity history of who entered what'],
      illo: 'clients',
    },
    {
      id: 'firms', icon: 'users', label: 'Accounting firms with teams', sub: '',
      pain: 'Many hands in the books, and no easy way to see who did what.',
      fit: 'Give your team roles, and see every request and entry in one place.',
      bullets: ['Roles: Super Admin, Admin, User and Viewer', 'Viewers can look but never post', 'Admins see everyone\'s activity, staff see their own', 'Add, disable and reset staff in the desktop app'],
      illo: 'roles',
    },
    {
      id: 'bookkeeping', icon: 'book-open-check', label: 'Consultancy and bookkeeping firms', sub: '',
      pain: 'Outsourced books mean volume, deadlines and zero room for mistakes.',
      fit: 'Post faster for every client without giving up control: every entry checked before and verified after.',
      bullets: ['Works for service businesses (professional fees with GST, no stock)', 'Client-by-client separation', 'Tamper-proof history of every entry', 'Past vouchers never edited'],
      illo: 'service',
    },
  ],
  soon: 'Coming soon: limit each staff member to chosen clients.',
  // Illustration data (invented names and figures only).
  switcher: {
    label: 'Company',
    steps: [
      { say: 'continue in ABC International Pvt Ltd', company: 'ABC International Pvt Ltd' },
      { say: 'continue in Mehta Traders', company: 'Mehta Traders' },
      { say: 'continue in Shah Consulting Services', company: 'Shah Consulting Services' },
    ],
    reply: 'receipt of ₹25,000 from Sunrise Traders posted.',
  },
  phone: { prompt: 'what does Sunrise Traders owe us?', reply: 'Sunrise Traders owes ₹2,78,700. Oldest bill: 96 days.' },
  clients: ['ABC International Pvt Ltd', 'Mehta Traders', 'Patel Pharma Distributors', 'Shah Consulting Services'],
  clientsActive: 'Locked to',
  // TODO(content): the brief does not say how Super Admin differs from Admin; confirm and reword.
  roles: [
    { role: 'Super Admin', can: 'Sees everyone\'s activity' },
    { role: 'Admin', can: 'Sees everyone\'s activity' },
    { role: 'User', can: 'Sees their own activity' },
    { role: 'Viewer', can: 'Looks, never posts' },
  ],
  service: {
    party: 'Shah Consulting Services',
    customer: 'Mehta Traders',
    line: 'Professional fees',
    amount: '₹40,000',
    tax: 'CGST 9% + SGST 9%',
    taxAmount: '₹7,200',
    total: '₹47,200',
    note: 'No stock items',
  },
};

/* ----------------------------------------------- 5.8 Security (dark chapter) */
export const security = {
  kicker: 'Security',
  h2: 'Your books never leave your office.',
  sub: 'PONT AI was designed around one rule: Tally\'s data stays on your own computer. Everything else is built to protect that.',
  tiles: [
    { icon: 'hard-drive', title: 'Data stays on your machine.', body: 'All checking and posting happen on your own computer or server. The PONT AI cloud only relays requests and stores no Tally data.' },
    { icon: 'unplug', title: 'No open ports.', body: 'The agent connects outward over an encrypted connection. Nothing on your network is opened to the internet, and Tally\'s own port stays local.' },
    // CONFIRMED BY TEAM 14-Dec-2026, recheck before launch
    { icon: 'server', title: 'Hosted on AWS in Mumbai.', body: 'The PONT AI cloud runs on Amazon Web Services in India, protected by an AWS web application firewall.' },
    // CONFIRMED BY TEAM 14-Dec-2026, recheck before launch
    // TODO(content): CONFIRM WITH TEAM: wording and date of the test before launch.
    // The body line below is a placeholder that only restates the title.
    { icon: 'scan-search', title: 'Independently penetration tested.', body: 'PONT AI has been penetration tested by an independent security tester.' },
    { icon: 'blocks', title: 'Every client walled off.', body: 'Each company\'s records are kept apart at the database level, and tested for cross-company leaks on every release.' },
    { icon: 'key-round', title: 'Encrypted secrets.', body: 'The agent\'s keys are sealed with AES-256 encryption, protected by Windows, and readable only by the service.' },
    { icon: 'link', title: 'Tamper-proof history.', body: 'Every request and entry is recorded on your machine in a hash-linked log: who asked, when, what was posted and the result.' },
    { icon: 'log-in', title: 'Secure sign-in.', body: 'You connect Claude with your PONT AI account (OAuth). No tool ever asks for a password, and all traffic runs over HTTPS.' },
  ],
  note: 'What Claude sees: your request, the files you attach and the answers PONT AI sends back, under your own Claude account and Anthropic\'s terms.',
};

/* ---------------------------------------------------------------- 5.9 Proof */
export const proof = {
  h2: 'Already live. Already posting.',
  // CLAIM: TEAM CLAIM, see CLAIMS.md item 4. Recheck before launch.
  line: 'PONT AI is live and running real entries in Tally every day.',
  promptLabel: 'You asked',
  resultLabel: 'PONT AI did',
  cards: [
    { kind: 'text', prompt: 'cash deposit 5 lakh city bank', result: 'Contra posted and verified.', detail: '' }, // shows the contra voucher card
    { kind: 'photo', prompt: 'Bill photo', result: 'Purchase order and purchase invoice, ₹6,66,225, IGST worked out.', detail: 'Also flagged: the bill\'s previous balance didn\'t match Tally.' },
    { kind: 'pdf', prompt: 'Give me ledger of these 5 parties in pdf', result: '109-page PDF, 3,298 entries.', detail: 'Every closing balance matching Tally to the paisa.', pages: '109 pages', entries: '3,298 entries' },
  ],
};

/* -------------------------------------------------------- 5.10 Set up in one day */
export const setup = {
  // CLAIM: "one working day, about 4 to 5 hours". Recheck before launch.
  h2: 'Up and running in one working day.',
  sub: 'Our team sets everything up with you, in about 4 to 5 hours.',
  steps: [
    { icon: 'user-plus', text: 'We create your PONT AI account.' },
    { icon: 'toggle-right', text: 'Switch on Tally\'s local connection (one setting in TallyPrime).' },
    { icon: 'download', text: 'Install the PONT AI agent on your Tally computer or server.' },
    { icon: 'link-2', text: 'Install the desktop app and pair it.' },
    { icon: 'message-square', text: 'Add PONT AI to Claude and say "check Tally status".' },
  ],
  needTitle: 'What you need',
  need: [
    { icon: 'monitor', text: 'TallyPrime running on Windows' },
    { icon: 'wifi', text: 'An internet connection on the Tally computer' },
    { icon: 'message-square', text: 'A Claude account (custom connectors work on every Claude plan)' },
    { icon: 'info', text: 'Tell us your Tally version and we\'ll confirm it before setup.' },
  ],
};

/* ----------------------------------------------------------------- Pricing */
/* Change a price here only. Totals and savings on the page, the FAQ answer, the
   search data and llms.txt are all worked out from `perMonth` and `months`. */
const inr = (n) => '₹' + n.toLocaleString('en-IN');
const plans = [
  { id: 'monthly', name: 'Monthly', months: 1, perMonth: 11500, term: 'Pay month by month.' },
  { id: 'three', name: '3 months', months: 3, perMonth: 10000 },
  { id: 'six', name: '6 months', months: 6, perMonth: 9000 },
  { id: 'year', name: '1 year', months: 12, perMonth: 7500, custom: true },
].map((p) => ({
  ...p,
  price: inr(p.perMonth),
  total: p.perMonth * p.months,
  term: p.term || `${inr(p.perMonth * p.months)} for ${p.custom ? 'the full year, paid upfront' : p.name}.`,
}));
const monthly = plans[0].perMonth;
export const pricing = {
  h2: 'Pay by the month. Save by the year.',
  sub: 'Every plan starts with everything PONT AI does today. Longer plans cost less each month and add more, up to a version built around your business.',
  per: 'per month + GST',
  plans: plans.map((p) => ({ ...p, saving: p.months > 1 ? `You save ${inr((monthly - p.perMonth) * p.months)}` : '' })),
  // What each card lists. `ready` items work today. `next` items are on the way and
  // carry a clock, so nobody pays for something thinking it already works.
  cards: {
    monthly: [
      { title: 'Ready today', kind: 'ready', items: [
        'Receipts, payments, contra and journal entries',
        'Sales orders, delivery notes, invoices and credit notes',
        'Purchase orders, goods receipts (GRN) and debit notes',
        'Supplier bills from a photo, against an order',
        'Customer orders and bank statements read from a file',
        'Bulk upload from Excel',
        'GST worked out on every entry, and a GST summary',
        'Balance sheet, P&L, stock, ledgers and dues, in Excel',
        'English, Hindi, Gujarati and more',
        'Many companies, always kept apart',
        'Team roles and a full activity history',
        'Set up with our team in one working day',
      ] },
      { title: 'On the way in this plan', kind: 'next', items: [
        'Bank deposits matched to sales invoices',
        'Purchase bills without an order',
        'New ledgers and stock items from chat',
        'Purchases matched with GSTR-2B',
      ] },
    ],
    three: [
      { lead: 'Everything in Monthly, plus' },
      { title: 'On the way in this plan', kind: 'next', items: [
        'Full bank reconciliation: UPI, NEFT, cheques and part payments',
        'TDS matching, challans and return data',
        'Books checked against GSTR-1 and GSTR-3B',
        'Bills by email or WhatsApp, many in one go',
        'Payment reminders, credit limits and MSME dues',
        'Cash flow, expense and profit reports, sent on a schedule',
        'Management dashboard',
        'Recurring entries, stock journals, batches and cost centres',
        'Checks for suspense, unusual entries and negative cash',
        'Approval before posting, and custom roles',
        'Google Sheets, payment gateways and an open API',
      ] },
    ],
    six: [
      { lead: 'Everything in 3 months, plus' },
      { title: 'Custom options', text: 'Pick what you need. We set it up and test it with you.', kind: 'option', items: [
        'Supplier bills and challans in your own formats',
        'Expense bills, and handwritten changes on bills',
        'TDS entries in one journal',
        'E-way bill transport details on invoices',
        'Ledger suggestions for each bill',
        'Day book, and this month against last month',
        'Customer advances and credit balances',
        'Entry numbers shown behind each answer',
        'Phone app for requests and alerts',
      ] },
    ],
    year: [
      { lead: 'Everything in 6 months, plus' },
      { title: 'Full customisation', text: 'PONT AI built around how your business works. For example:', kind: 'project', items: [
        'Your ERP, CRM, billing or POS software connected',
        'E-commerce and quick commerce orders and settlements',
        'Manufacturing entries from your bill of materials',
        'Payroll entries with PF and ESI',
        'Import and export bills in foreign currency',
        'Direct bank feed, and payment files for your bank',
        'GST portal connection',
        'An AI agent for one job, such as daily order entry',
      ], after: 'These are only examples. Need something else? Tell us and we will build it. We agree on the scope with you first.' },
    ],
  },
  legend: 'On the way: not ready today. Ask us for the date before you choose a plan.',
  table: {
    title: 'Every feature, plan by plan',
    feature: 'Feature',
    cols: ['Monthly', '3 months', '6 months', '1 year'],
    ready: 'Ready today', next: 'On the way', custom: 'Custom', none: 'Not in this plan',
    customNote: 'Set up or built for you',
  },
  choose: 'Choose',
  note: 'GST is extra on all prices and totals. You also need your own Claude account, which is not part of these prices.',
};

/* ------------------------------------------------------------------ 5.11 FAQ */
export const faq = {
  h2: 'Questions, answered.', // TODO(content): the brief gives no FAQ heading; confirm.
  more: 'See all FAQs',
  moreHref: '/faqs/',
  items: [
    ['Is my Tally data safe?', 'Your Tally data stays on your own computer or server. The PONT AI cloud only relays requests and doesn\'t store your books. The agent connects outward, so no port on your network is opened.'],
    ['Will AI mess up my books?', 'Every name must match Tally exactly, tax and totals are recalculated from your own masters, and every entry is read back and compared after posting. If anything is unclear, PONT AI asks first.'],
    ['Does it post straight away, or ask me to approve?', 'It posts a checked entry straight away and shows you exactly what was entered. It only stops to ask when something is unclear, like which bank ledger you meant.'],
    ['Can it edit or delete old entries?', 'No, by design. PONT AI never edits, cancels or deletes existing vouchers. Make those changes directly in Tally.'],
    ['What if the same bill gets sent twice?', 'Every entry carries a unique reference. The same request, document or supplier invoice is never posted twice.'],
    ['Does Tally need to be open?', 'Yes. TallyPrime must be running with your company open on the computer where the agent is installed.'],
    ['Does it work with Tally on a server and Remote Desktop?', 'Yes. Install the agent on the server, next to Tally. Staff should disconnect their Remote Desktop session rather than sign out, so Tally keeps running.'],
    ['I handle many companies. How do I stop entries landing in the wrong one?', 'Name the company and every request in that chat goes there. A request with no company, a wrong name or a company that isn\'t open is refused, and nothing is posted.'],
    ['Can my team use it?', 'Yes, with roles: Super Admin, Admin, User and Viewer. Viewers can look but can\'t post, and admins see everyone\'s activity.'],
    ['Which Claude plan do I need?', 'PONT AI connects to Claude as a custom connector, which works on every Claude plan. We\'ll help you pick the right one in the demo.'],
    ['Which Tally versions are supported?', 'PONT AI works with TallyPrime. Tell us your version and we\'ll confirm before setup.'],
    ['How much does PONT AI cost?', `${pricing.plans[0].price} per month if you pay monthly, ${pricing.plans[1].price} per month for 3 months, ${pricing.plans[2].price} per month for 6 months, or ${pricing.plans[3].price} per month for 1 year. GST is extra. Every plan includes everything PONT AI does today. Longer plans add more features and custom options, and the ones still on the way are marked with a clock in the plan list. The 1 year plan is paid upfront for the full year and includes full customisation.`],
    // CLAIM: setup time, see CLAIMS.md item 5.
    ['How long does setup take?', 'About 4 to 5 hours, done with our team, in one working day.'],
    ['Does Tally slow down while PONT AI works?', 'Tally pauses briefly while it answers a request, usually a second or two, and a few seconds for very long vouchers.'],
    ['What can\'t it do yet?', 'Purchase invoices without a purchase order, stock journals, Tally batches, creating stock items, matching bank lines to bills by itself, TDS matching and checks against GST returns are on the way. RCM, TCS, price changes and filing GST returns are not supported today. Voice notes are coming soon.'],
  ],
};

/* ------------------------------------------------------------ 5.12 Final CTA */
export const cta = {
  h2: 'See it post your first entry.',
  // CLAIM / TODO(content): confirm demo length (20 minutes).
  sub: 'Book a 20-minute demo. We\'ll show PONT AI working on sample books, live.',
  tagline: 'Type it. Snap it. Tally\'s done.',
  // Exactly 9 lines: on scroll each one folds back into one of the P's 9 bars.
  answerLines: [
    'Done. Sales invoice no. 212',
    'posted in Mehta Traders.',
    'Sunrise Traders Dr ₹1,18,000',
    'Sales 18% Cr ₹1,00,000',
    'CGST ₹9,000',
    'SGST ₹9,000',
    'Total ₹1,18,000',
    'Read back from Tally',
    'and verified.',
  ],
  form: {
    title: 'Or tell us a little about you',
    name: 'Your name',
    company: 'Company',
    phone: 'Phone',
    phoneHint: 'Indian mobile number, for example 98765 43210',
    phoneError: 'Please enter a valid Indian mobile or landline number.',
    requiredError: 'Please fill in this field.',
    role: 'I am a',
    roles: ['Business owner', 'Multi-company owner', 'CA', 'Accounting firm', 'Bookkeeping firm'],
    plan: 'Plan',
    planUnsure: 'Not sure yet',
    submit: 'Email my demo request',
    note: 'This opens your email app with the details filled in. Nothing is stored on this page.',
    subject: 'PONT AI demo request',
    bodyIntro: 'Hello, I would like a demo of PONT AI.',
  },
};

/* --------------------------------------------------------------- 5.13 Footer */
export const footer = {
  tagline: 'Type it. Snap it. Tally\'s done.',
  about: 'PONT AI is a product of gaa-tha. Gaatha Global Marketing Private Limited, Gujarat, India.',
  smallPrint: 'TallyPrime is a trademark of Tally Solutions Pvt. Ltd. Claude is a trademark of Anthropic. PONT AI is an independent product and is not affiliated with or endorsed by either company.',
  copyright: 'gaa-tha',
  navLabel: 'Footer',
  productTitle: 'Product',
  product: [
    { label: 'How it works', href: '#how-it-works' },
    { label: 'Features', href: '#features' },
    { label: 'Who it\'s for', href: '#who' },
    { label: 'Security', href: '#security' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Book a demo', href: '#demo' },
  ],
  learnTitle: 'Learn',
  learn: [
    { label: 'Blogs', href: '/blogs/' },
    { label: 'FAQs', href: '/faqs/' },
    { label: 'Blog feed (RSS)', href: '/blogs/feed.xml' },
  ],
  guidesTitle: 'Popular guides',
  // TODO(legal): add Privacy policy and Terms links once the lawyer's pages exist.
};

/* -------------------------------------------------------------------- 404 */
export const notFound = {
  title: 'Page not found | PONT AI',
  h1: 'This page didn\'t make it across the bridge.',
  sub: 'The address may be mistyped, or the page has moved.',
  home: 'Back to PONT AI',
};
