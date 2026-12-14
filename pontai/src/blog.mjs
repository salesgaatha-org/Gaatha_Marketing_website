/**
 * PONT AI blog (pontai.gaa-tha.com/blogs/): page copy and categories.
 *
 * The posts themselves are Markdown files in pontai/content/blogs/<slug>.md
 * (format: pontai/README.md). Same house rules as src/site.mjs.
 */

export const blogPage = {
  url: 'https://pontai.gaa-tha.com/blogs/',
  title: 'PONT AI Blog: automate Tally, accounting and billing with AI',
  description: 'Practical guides for Indian businesses, CAs and accountants: automate Tally entries, billing and GST, and use Claude for accounting, safely.',
  kicker: 'The PONT AI blog',
  h1: 'Guides to automate Tally, accounting and billing with AI.',
  sub: 'Plain-English guides for business owners, accountants and CAs who use TallyPrime. What to automate, how to keep your books safe, and where AI really helps.',
  filterLabel: 'Filter guides by topic',
  all: 'All guides',
  featured: 'Start here',
  noPosts: 'No guides in this topic yet.',
  read: 'Read the guide',
  minRead: 'min read',
  updated: 'Updated',
  published: 'Published',
  by: 'By the PONT AI team',
  author: 'PONT AI team',
  quickAnswer: 'Quick answer',
  takeaways: 'Key takeaways',
  onThisPage: 'On this page',
  faqTitle: 'Questions people also ask',
  relatedTitle: 'Keep reading',
  breadcrumb: 'Breadcrumb',
  home: 'PONT AI',
  blogs: 'Blogs',
  share: 'Share this guide',
  copyLink: 'Copy link',
  copied: 'Link copied',
  faqBandTitle: 'Have a quick question?',
  faqBandBody: '{n} short answers about automating Tally with AI, GST, data safety, teams and setup.', // {n} = number of FAQs
  faqBandCta: 'Browse the FAQs',
  sideCardTitle: 'See it post an entry in Tally.',
  sideCardBody: 'We\'ll show PONT AI working on sample books, live.',
  ctaTitle: 'Type it. Snap it. Tally\'s done.',
  ctaBody: 'PONT AI connects TallyPrime to Claude. Type an entry or snap a bill, and it is checked against your books, posted into Tally and read back to you.',
  ctaSecondary: 'See how it works',
  feedTitle: 'PONT AI Blog',
  // Labels in the example conversations inside posts.
  example: 'Example in Claude',
  you: 'You',
  pontai: 'PONT AI',
};

/* One entry per category. A post's `category` must match a `name` here. */
export const categories = [
  { key: 'tally', name: 'Tally', icon: 'file-spreadsheet', blurb: 'Faster, cleaner TallyPrime' },
  { key: 'automation', name: 'Accounting automation', icon: 'workflow', blurb: 'Less typing, more checking' },
  { key: 'billing', name: 'Billing', icon: 'receipt', blurb: 'Invoices, bills and GST' },
  { key: 'ai', name: 'AI for accounting', icon: 'bot', blurb: 'Claude, ChatGPT and your books' },
];

/* Order of the posts on the blog page; the first one is featured.
   Posts not listed here follow, newest first. */
export const order = [
  'how-to-automate-tally',
  'how-to-use-claude-for-accounting',
  'how-to-automate-billing',
  'is-ai-safe-for-accounting',
  'how-to-automate-accounting',
  'how-to-use-claude-for-billing',
  'chatgpt-for-accounting',
  'excel-to-tally',
  'how-to-optimize-tally',
  'how-to-improve-billing-system',
  'how-to-optimize-accounting',
  'automate-tally-for-ca-firms',
];

/* Posts linked from every page footer. */
export const footerPosts = ['how-to-automate-tally', 'how-to-use-claude-for-accounting', 'how-to-automate-billing', 'chatgpt-for-accounting'];
