/**
 * Seed data for Pinnacle Mart.
 * Run with: npm run db:seed
 *
 * Creates two admin users, the service catalogue, case studies, insights,
 * team, testimonials, sample enquiries and site settings. Existing rows are
 * matched by slug/email, so re-running is safe.
 */
import { PrismaPg } from '@prisma/adapter-pg';
import { InquiryStatus, PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { applyDatabaseUrl } from '../src/env/database-url';

applyDatabaseUrl();
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const daysAgo = (days: number, hour = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 0, 0, 0);
  return date;
};

async function main() {
  // ---------------------------------------------------------------- users
  const adminPassword = await bcrypt.hash('Admin@12345', 10);
  const editorPassword = await bcrypt.hash('Editor@12345', 10);

  await prisma.user.upsert({
    where: { email: 'admin@pinnaclemart.com' },
    update: { name: 'Arif Hossain', role: Role.ADMIN },
    create: {
      name: 'Arif Hossain',
      email: 'admin@pinnaclemart.com',
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'editor@pinnaclemart.com' },
    update: { name: 'Farhana Rahman', role: Role.EDITOR },
    create: {
      name: 'Farhana Rahman',
      email: 'editor@pinnaclemart.com',
      passwordHash: editorPassword,
      role: Role.EDITOR,
    },
  });

  // ------------------------------------------------------------- services
  const services = [
    {
      slug: 'custom-software',
      title: 'Custom software',
      tagline: 'Operational systems shaped around how your team already works.',
      description:
        'Most teams do not need another SaaS subscription. They need the thing they have been maintaining in a spreadsheet for six years, built properly: one record, clear ownership, an audit trail and a UI people stop complaining about.\n\nWe start with the work, not the framework. Two weeks shadowing the people who will use the system usually reshapes the scope, and always saves money. Then we build in fortnightly slices you can click through, so nobody is surprised at launch.',
      icon: 'code',
      features: [
        'Workflow mapping before any build',
        'Role-based access and approvals',
        'Audit trail on every record',
        'Deployment runbooks you can operate yourself',
      ],
      engagement: '6–16 weeks',
      startingAt: 'From BDT 6,500',
      order: 1,
    },
    {
      slug: 'platforms',
      title: 'Web platforms',
      tagline: 'Portals, booking flows and storefronts that survive launch day.',
      description:
        'A customer portal is an operations product wearing a marketing face. It needs real permissions, real error handling and a content model your team can edit without calling us.\n\nWe build on Next.js and NestJS, ship a sane admin panel with every platform, and hand over the deployment so your own developers can keep going.',
      icon: 'layers',
      features: [
        'Customer and partner portals',
        'Booking, ordering and payments',
        'Editable content, not hardcoded copy',
        'Admin panel included',
      ],
      engagement: '8–20 weeks',
      startingAt: 'From BDT 9,000',
      order: 2,
    },
    {
      slug: 'integration',
      title: 'Systems integration',
      tagline: 'Connect the ERP, the bank, the courier and the spreadsheet nobody mentions.',
      description:
        'Integration work is where estimates quietly die. Two systems that both claim to have "a REST API" rarely agree on what a customer or an invoice is, and the reconciliation only shows up when someone counts.\n\nWe map the contract, write an adapter you can test, and add a dashboard that shows what failed and why. Idempotency and replay are part of the design, not a patch after the first duplicate payment.',
      icon: 'spark',
      features: [
        'Payment, ERP and logistics connectors',
        'Idempotent jobs with replay',
        'Failure dashboard, not just logs',
        'Contract tests between systems',
      ],
      engagement: '3–10 weeks',
      startingAt: 'From BDT 4,000',
      order: 3,
    },
    {
      slug: 'cloud-reliability',
      title: 'Cloud & reliability',
      tagline: 'Infrastructure and pipelines that make releases boring.',
      description:
        'If deploying on a Friday is still a group decision, the problem is not your developers. It is the absence of a repeatable path from commit to production.\n\nWe containerise the stack, put CI in front of it, add backups you have actually restored, and leave monitoring that pages a human only when a human is needed.',
      icon: 'cloud',
      features: [
        'Dockerised environments',
        'CI/CD with preview deploys',
        'Backups with restore drills',
        'Uptime and error monitoring',
      ],
      engagement: 'Ongoing retainer',
      startingAt: 'From BDT 1,200 / month',
      order: 4,
    },
    {
      slug: 'data',
      title: 'Data & reporting',
      tagline: 'One trustworthy number, then the dashboard that shows it.',
      description:
        'Three departments, three revenue figures, one board meeting. Before any chart is worth building, the definitions have to be agreed and the pipeline has to be trustworthy.\n\nWe model the warehouse, schedule the loads, and build reporting on top of PostgreSQL — with the definitions written down where everyone can find them.',
      icon: 'data',
      features: [
        'Warehouse and metric modelling',
        'Scheduled ETL with failure alerts',
        'Role-scoped dashboards',
        'Definitions documented, not folklore',
      ],
      engagement: '4–12 weeks',
      startingAt: 'From BDT 5,000',
      order: 5,
    },
    {
      slug: 'domain-registration',
      title: 'Domain registration',
      tagline: 'The name, the DNS and the records everything else depends on.',
      description:
        'A domain is not a one-off purchase. It is a set of records that mail, websites and service verification all rely on — and the reason a site can disappear while the invoice is paid.\n\nWe register or transfer the name, put DNS on a provider you control, and write down every record. If you already own domains, we audit them: expiry dates, registrar locks, SSL, and the subdomains nobody remembers creating.',
      icon: 'globe',
      features: [
        'Registration and registrar transfers',
        'DNS hosted where you control it',
        'SSL and renewal reminders',
        'A written record inventory',
      ],
      engagement: 'Same day',
      startingAt: 'At registrar cost + setup',
      order: 6,
    },
    {
      slug: 'business-email',
      title: 'Business email',
      tagline: 'Google Workspace or Microsoft 365, set up so mail actually arrives.',
      description:
        'Buying mailboxes is the easy part. The work is in the DNS: SPF, DKIM and DMARC, aliases that route to the right person, and a migration that does not lose the last three years of correspondence.\n\nWe set up the tenant, migrate existing mail, configure authentication, and leave a short document explaining what to change when someone joins or leaves.',
      icon: 'mail',
      features: [
        'Google Workspace or Microsoft 365',
        'SPF, DKIM and DMARC configured',
        'Mailbox migration with no lost mail',
        'Aliases, groups and offboarding notes',
      ],
      engagement: '2–5 days',
      startingAt: 'Per mailbox, at provider cost',
      order: 7,
    },
    {
      slug: 'vps-servers',
      title: 'VPS servers',
      tagline: 'Linux servers provisioned, hardened and monitored — in your name.',
      description:
        'A VPS is only useful if someone owns the boring parts: updates, firewalls, backups and the certificate that expires at the worst moment.\n\nWe provision Ubuntu or Debian to the size the workload needs, put your SSH keys on it, close everything except 80, 443 and SSH, and wire it into monitoring before the first deploy. The server stays in your account, with the root password and the runbook.',
      icon: 'server',
      features: [
        'Ubuntu or Debian, sized to the workload',
        'SSH keys, firewall and unattended upgrades',
        'Docker and reverse proxy ready',
        'Monitoring and alerting from day one',
      ],
      engagement: '1–2 days',
      startingAt: 'At provider cost + setup',
      order: 8,
    },
    {
      slug: 'hosting',
      title: 'Web hosting',
      tagline: 'Managed hosting for the sites we build — staging included.',
      description:
        'Shared hosting is cheap until a runtime changes under you. We host the sites we build on the same Docker stack we ship: a reverse proxy with automatic TLS, a database that is backed up, and a staging environment for the next change.\n\nYou keep the server access and the runbook. We keep the monitoring, the restore drills and the person who answers when a certificate does not renew.',
      icon: 'cloud',
      features: [
        'Dockerised deployments with automatic TLS',
        'Staging environment for every change',
        'Nightly backups with restore checks',
        'Uptime monitoring and alerts',
      ],
      engagement: 'Monthly',
      startingAt: 'Monthly retainer',
      order: 9,
    },
    {
      slug: 'server-management',
      title: 'Server management',
      tagline: 'Patching, monitoring and backups — the work that keeps a server boring.',
      description:
        'Provisioning a server is a day’s work. Keeping it healthy is a monthly habit: security updates, disk space, certificates, log rotation and a backup that has actually been restored.\n\nWe take on that routine for servers we set up and for servers someone else left behind: a written checklist, a monthly report, and an on-call path for the things that cannot wait until Monday.',
      icon: 'shield',
      features: [
        'Monthly patching and dependency updates',
        'Uptime, disk and certificate monitoring',
        'Backups with scheduled restore tests',
        'Incident response and a written monthly report',
      ],
      engagement: 'Monthly',
      startingAt: 'Monthly retainer',
      order: 10,
    },
    {
      slug: 'cctv-solutions',
      title: 'CCTV solutions',
      tagline: 'Reliable video surveillance designed around your premises and operations.',
      description:
        'A useful CCTV system starts with understanding the site: entrances, shared areas, lighting and how footage will be reviewed. We survey your premises, recommend camera coverage and recording capacity, and install and configure a system that your team can use confidently.\n\nWe also document the setup and explain access, retention and routine maintenance so the system remains useful after installation.',
      icon: 'shield',
      features: [
        'Site survey and camera placement plan',
        'Supply and installation of suitable cameras',
        'Recording, remote viewing and user setup',
        'Handover, maintenance guidance and support',
      ],
      engagement: 'Scoped after site survey',
      startingAt: 'Quoted after site survey',
      order: 11,
    },
    {
      slug: 'access-control-devices',
      title: 'Access control devices',
      tagline: 'Manage who can enter your premises with practical, dependable access control.',
      description:
        'From a single controlled door to a multi-entry workplace, access control should fit the way your people and visitors move through the building. We assess the doors and daily workflows, recommend suitable devices, and install and configure a system with clear user and access management.\n\nYour team receives a practical handover covering enrollment, permissions and routine administration, with support available as your requirements change.',
      icon: 'layers',
      features: [
        'Door and workflow assessment',
        'Supply and installation of access control devices',
        'User enrollment and access permissions setup',
        'Handover, administration guidance and support',
      ],
      engagement: 'Scoped after site survey',
      startingAt: 'Quoted after site survey',
      order: 12,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: service,
      create: { ...service, published: true },
    });
  }

  // ------------------------------------------------------------- projects
  const projects = [
    {
      slug: 'german-butcher',
      title: 'German Butcher online shop',
      client: 'German Butcher',
      industry: 'Food & retail',
      year: 2026,
      summary:
        'Online shop and product catalogue for a German sausage and meat producer, with retail partners, recipes and a store locator.',
      challenge:
        'The company sells through supermarkets, hotels and restaurants. The site had to do what a shelf cannot: show the full range, keep offers current, and tell customers where to buy.',
      approach:
        'A Next.js storefront with category browsing, featured and popular products, special offers, recipes and a where-to-buy section listing retail partners across Dhaka.',
      outcome:
        'Live at [germanbutcherbd.com](https://www.germanbutcherbd.com) — the product catalogue, current offers and partner listings in one place.',
      highlights: [
        'Categorised product catalogue',
        'Special offers and recipes',
        'Where-to-buy partner listings',
      ],
      stack: ['Next.js', 'AWS S3'],
      palette: 'emerald',
      featured: true,
      order: 1,
    },
    {
      slug: 'mahi-computer',
      title: 'Mahi Computer institute site',
      client: 'Mahi Computer',
      industry: 'Education',
      year: 2026,
      summary:
        'Course catalogue and admissions site for a computer training institute in Gulshan, Dhaka.',
      challenge:
        'Ten course tracks — web development, graphics, AutoCAD, office applications and more — needed one place where prospective students could compare courses, meet the instructors and read student feedback.',
      approach:
        'A Bengali-first site with English course names: course listings, instructor profiles, student reviews, an image gallery and a contact section, built on Next.js.',
      outcome:
        'Live at [mahicomputerbd.com](https://mahicomputerbd.com) — course information and enquiries in one place for students in Gulshan and nearby areas.',
      highlights: [
        'Ten course tracks',
        'Instructor profiles',
        'Student reviews in Bengali and English',
      ],
      stack: ['Next.js'],
      palette: 'signal',
      featured: true,
      order: 2,
    },
    {
      slug: 'gp-print-shop',
      title: 'GP Print Shop services site',
      client: 'GP Print Shop',
      industry: 'Printing & retail',
      year: 2026,
      summary:
        'A service catalogue, pricing and quote path for a print shop in Cape Town.',
      challenge:
        'Orders arrived by phone and WhatsApp while services and prices were scattered across social posts. The site had to explain the full range and make asking for a quote obvious.',
      approach:
        'A Next.js site with a service catalogue, transparent pricing bands, a four-step order process, customer quotes and a direct call and WhatsApp contact path.',
      outcome:
        'Live at [gpprintshop.com](https://gpprintshop.com) — services, prices and contact in one place.',
      highlights: [
        'Service catalogue with pricing',
        'Four-step order process',
        'Direct call and WhatsApp contact',
      ],
      stack: ['Next.js'],
      palette: 'graphite',
      featured: false,
      order: 3,
    },
    {
      slug: 'tokyo-kitchen',
      title: 'Tokyo Kitchen launch site',
      client: 'Tokyo Kitchen',
      industry: 'Hospitality',
      year: 2026,
      summary:
        'A bilingual launch page for a Japanese restaurant in Gulshan while the full menu site is built.',
      challenge:
        'The kitchen opened before its website was finished. It needed a credible page immediately — what the place is, where it is and how to order — without pretending to be a full site.',
      approach:
        'A single page in Japanese and English: the brand, the offer, the Gulshan address, a tap-to-call number and a Facebook contact.',
      outcome:
        'Live at [tokyokitchen.com.bd](https://tokyokitchen.com.bd) while the full menu site is built.',
      highlights: ['Bilingual launch page', 'Tap-to-call and address', 'Facebook contact'],
      stack: ['Next.js'],
      palette: 'moss',
      featured: false,
      order: 4,
    },
    {
      slug: 'sawari-documents',
      title: 'Sawari bike inventory & documents',
      client: 'Sawari BD',
      industry: 'Mobility',
      year: 2026,
      summary:
        'A sign-in-protected platform for tracking bikes and the documents attached to each one.',
      challenge:
        'Inventory and paperwork for a bike business lived in spreadsheets and shared folders. The team needed one place to check a bike’s record and the documents attached to it.',
      approach:
        'A Next.js platform behind a sign-in: bikes as records, documents stored alongside each one, and a single view for the team instead of scattered files.',
      outcome:
        'Live at [doc.sawaribd.com](https://doc.sawaribd.com). Access is restricted to the team, so there is no public demo.',
      highlights: [
        'Sign-in protected',
        'Bike inventory records',
        'Documents attached per bike',
      ],
      stack: ['Next.js'],
      palette: 'emerald',
      featured: false,
      order: 5,
    },
    {
      slug: 'greenpac-energy',
      title: 'Greenpac Energy corporate site',
      client: 'Greenpac Energy',
      industry: 'Renewable energy',
      year: 2026,
      summary:
        'Corporate site for a Bangladeshi solar and renewable energy company, from residential installs to industrial systems.',
      challenge:
        'Greenpac designs and installs solar systems for homes, housing complexes, factories and government buildings, but its online presence did not show the scale of that work. Prospective customers needed capacity proof — installed and ongoing megawatts, carbon reduction — alongside services and the 25-year module warranty.',
      approach:
        'A Next.js site with live capacity statistics (delivered, ongoing and total MW, carbon reduction), the full service catalogue across solar, wind and bio-energy, a four-step work process from planning to operations and maintenance, and a why-solar section for first-time buyers.',
      outcome:
        'Live at [greenpacbd.org](https://greenpacbd.org) — the company’s delivered capacity, services and support commitments in one place for customers nationwide.',
      highlights: [
        'Live capacity and carbon-reduction statistics',
        'Full renewable service catalogue',
        'Four-step delivery and maintenance process',
      ],
      stack: ['Next.js', 'TypeScript'],
      palette: 'moss',
      featured: false,
      order: 6,
    },
    {
      slug: 'northline-cold-chain',
      title: 'Cold-chain ERP across nine depots',
      client: 'Northline Cold Chain',
      industry: 'Logistics',
      year: 2025,
      summary:
        'One stock and batch record for a temperature-controlled distributor, replacing forty spreadsheets and a nightly reconciliation call.',
      challenge:
        'Nine depots reconciled stock by phone every evening. Batch numbers lived in files only one supervisor understood, and month-end close took six working days of counting and arguing.',
      approach:
        'We spent two weeks on the loading dock before writing anything. The build followed the physical path of a pallet: receive, put away, pick, dispatch, return. A NestJS service records stock as batch movements rather than overwriting a quantity, and the Next.js console runs on handheld scanners that keep working when the depot Wi-Fi does not.',
      outcome:
        'Month-end close now runs in a single day. Spoilage is traceable to the batch, vehicle and depot, and the nightly reconciliation call no longer happens.',
      highlights: [
        'Batch-level traceability across 9 depots',
        'Month-end close: 6 days to 1',
        'Offline scanning that reconciles on reconnect',
      ],
      stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker'],
      palette: 'emerald',
      featured: true,
      order: 1,
    },
    {
      slug: 'meghna-retail-pos',
      title: 'POS and inventory for twenty-three counters',
      client: 'Meghna Retail',
      industry: 'Retail',
      year: 2024,
      summary:
        'A shared catalogue, per-counter stock, and a POS that keeps selling when the connection does not.',
      challenge:
        'Every counter sold from the same warehouse but kept its own price list. Transfers were written in a ledger, then keyed into head office a week later. Discounts were a verbal agreement.',
      approach:
        'One product catalogue with per-counter stock positions. A transfer moves inventory the moment it is dispatched, and the receiving counter sees it in transit. The POS writes locally first, then syncs, so a dropped connection is an inconvenience rather than a closed till.',
      outcome:
        'Stock discrepancies became an exception report instead of a weekly firefight. A price change now publishes to every counter in one action.',
      highlights: [
        '23 counters on one catalogue',
        'Transfers post on dispatch, not arrival',
        'Keeps selling through network drops',
      ],
      stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Docker'],
      palette: 'graphite',
      featured: true,
      order: 2,
    },
    {
      slug: 'sundarban-exchange',
      title: 'Remittance operations console',
      client: 'Sundarban Exchange',
      industry: 'Financial services',
      year: 2025,
      summary:
        'Case-based compliance and same-day reconciliation for a remittance business moving money across six corridors.',
      challenge:
        'Compliance checks lived in a shared drive as a checklist. Reconciling partner files against the ledger took three people and a spreadsheet, and breaks were usually found at month end.',
      approach:
        'Every remittance became a case with evidence attached, and approvals were separated by role. A reconciliation job compares the partner file to the ledger each morning and opens a break with the exact transaction references, not a total that does not match.',
      outcome:
        'Each remittance now carries its own audit trail. Reconciliation exceptions surface the same morning, while the money is still traceable.',
      highlights: [
        'Evidence attached to every remittance',
        'Same-day reconciliation breaks',
        'Role-separated approvals',
      ],
      stack: ['Next.js', 'NestJS', 'PostgreSQL', 'Redis'],
      palette: 'moss',
      featured: false,
      order: 3,
    },
    {
      slug: 'carepoint-diagnostics',
      title: 'Patient results portal',
      client: 'CarePoint Diagnostics',
      industry: 'Healthcare',
      year: 2024,
      summary:
        'Signed reports reach patients the same day, without a courier or a phone call to the front desk.',
      challenge:
        'Reports were printed and couriered across the city. Patients called the front desk for results that had already been signed off, and the desk had no way to tell them apart from samples still in the lab.',
      approach:
        'A portal that publishes a result only after pathologist sign-off, with an SMS notification and a PDF that matches the printed report line for line. Front-desk staff see the same status the patient sees.',
      outcome:
        'Result-related calls to the front desk fell sharply. Patients collect signed reports the same day, and the lab stopped printing for collection.',
      highlights: ['Results gated on sign-off', 'SMS notification', 'Print-identical PDFs'],
      stack: ['Next.js', 'NestJS', 'PostgreSQL'],
      palette: 'signal',
      featured: false,
      order: 4,
    },
  ];

  for (const project of projects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: project,
      create: { ...project, published: true },
    });
  }

  // The four original case studies stay in the database as drafts for future use.
  await prisma.project.updateMany({
    where: {
      slug: {
        in: [
          'northline-cold-chain',
          'meghna-retail-pos',
          'sundarban-exchange',
          'carepoint-diagnostics',
        ],
      },
    },
    data: { published: false, featured: false },
  });

  // ---------------------------------------------------------------- posts
  const posts = [
    {
      slug: 'erp-replacement-slipping',
      title: 'Why your ERP replacement keeps slipping',
      excerpt:
        'Replacement projects rarely fail at the coding stage. They fail because the old system is still the only place where three departments agree.',
      category: 'Delivery',
      author: 'Arif Hossain',
      readMinutes: 7,
      content: `Every failed ERP replacement I have been called into has the same shape. The vendor is late, the team is tired, and somewhere in finance there is a spreadsheet that quietly still runs the month-end.

The code was never the hard part.

## The old system is a treaty

A fifteen-year-old system encodes agreements nobody wrote down. Sales discounts that finance tolerates. A stock adjustment that operations treats as normal. The reason nobody can switch it off is not the technology — it is that the replacement has to renegotiate all of those agreements at once.

If you start the build before those agreements are visible, you are not replacing a system. You are starting an argument with a deadline attached.

## What actually helps

- **Map the exceptions first.** The happy path is easy to specify. The twenty exceptions are the project.
- **Give every number an owner.** One definition of "open order", written down, signed off by the person who will be blamed when it is wrong.
- **Ship a slice that removes real work.** Not a module. A task somebody does forty times a day.
- **Keep the old system readable during cutover.** A read-only window beats a big-bang switch and a war room.

> A replacement project is a change-management project with a database attached. Treat the database as the easy part.

## The estimate nobody gives you

Data migration is usually quoted as a percentage. In practice it is the only task that can invalidate every other estimate, because you cannot know what is in a fifteen-year-old table until you look.

Budget for two passes: one to find out what the data actually means, and one to move it. The first pass is the one that saves the project.`,
      published: true,
      publishedAt: daysAgo(9, 9),
    },
    {
      slug: 'postgres-indexes-that-earn-their-keep',
      title: 'Postgres indexes that earn their keep',
      excerpt:
        'A practical way to find the indexes your application actually uses, and the ones quietly taxing every write.',
      category: 'Engineering',
      author: 'Nusrat Jahan',
      readMinutes: 6,
      content: `Most production databases I audit have two problems at once: queries doing sequential scans on tables with a million rows, and four indexes nobody can explain.

Both cost money. The first costs latency, the second costs every insert.

## Start with what is slow, not what is missing

\`pg_stat_statements\` tells you where the time goes. Sort by total execution time, not mean — a 40 ms query called 90,000 times a day matters more than the 2 s report nobody runs.

Then check the plan:

\`\`\`sql
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, status, created_at
FROM inquiries
WHERE status = 'NEW'
ORDER BY created_at DESC
LIMIT 20;
\`\`\`

If you see a sequential scan plus a sort on a table you know is large, the index is obvious: \`(status, created_at DESC)\` covers the filter and the ordering in one structure.

## Composite order is not arbitrary

An index on \`(a, b)\` helps queries filtering on \`a\`, or on \`a\` and \`b\`. It does not help a query that only filters on \`b\`. Put the equality column first, the range or sort column second.

## Find the indexes that cost you

\`\`\`sql
SELECT relname, indexrelname, idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan ASC;
\`\`\`

Anything with a scan count of zero after a full traffic cycle is a candidate for removal — especially if it duplicates a prefix of another index. Drop it in staging first, watch the write throughput, then repeat in production with a rollback ready.

## The habit that keeps it clean

Every migration that adds an index should say which query it serves, in a comment. Six months later, that comment is the difference between a considered schema and archaeology.`,
      published: true,
      publishedAt: daysAgo(24, 11),
    },
    {
      slug: 'integration-layer-nobody-budgets',
      title: 'The integration layer nobody budgets for',
      excerpt:
        'Two systems with REST APIs can still disagree about what an invoice is. Here is where integration budgets actually go.',
      category: 'Architecture',
      author: 'Tanvir Ahmed',
      readMinutes: 5,
      content: `"It has an API" is not an integration plan.

I have watched a two-week connector estimate become a nine-week project because the payment provider returned success for a transaction that later failed, and nobody had written down what "success" meant.

## Three questions before the first line of code

1. **What is the unit of truth?** An invoice, a payment, a shipment. If the two systems disagree on the identifier, every retry creates a duplicate.
2. **What happens on timeout?** A timeout is not a failure. The request may have succeeded. Without idempotency keys you will find out twice.
3. **Who owns the reconciliation?** Someone has to look at the breaks every morning. If nobody owns it, the dashboard is decoration.

## Design for replay

Store the inbound payload before you process it. Store the outbound attempt before you send it. Then a failed job is a row with a status, not a support ticket with a screenshot.

\`\`\`text
webhook_received → stored → processed → acknowledged
                       ↘ failed → retried (with backoff) → dead letter
\`\`\`

That table is also your audit trail when finance asks why a customer was charged twice.

## The part that is genuinely hard

Mapping fields is tedious but straightforward. Mapping *semantics* is the work: what counts as paid, when a refund is final, whether a cancelled order frees stock immediately or on return.

Write those rules down in the repository. They are the integration. The code is just where they live.`,
      published: true,
      publishedAt: daysAgo(38, 15),
    },
    {
      slug: 'discovery-questions',
      title: 'Nine questions we ask before writing code',
      excerpt:
        'The discovery checklist we run on every project, and the answers that make us re-scope before the first sprint.',
      category: 'Process',
      author: 'Farhana Rahman',
      readMinutes: 4,
      content: `Discovery is not a kickoff meeting with a whiteboard. It is a short, uncomfortable audit of what the business actually depends on.

These are the questions we ask in the first week. A vague answer is a finding, not a blocker.

1. Who does this task today, and what happens when they are on leave?
2. Which spreadsheet is the real system of record?
3. What is the busiest hour, and what breaks during it?
4. Which report does someone rebuild by hand every month?
5. What must never happen — double payment, lost stock, wrong patient?
6. Who approves an exception, and how do they record it?
7. What has to keep working when the internet does not?
8. Which three numbers would tell you this project worked?
9. Who will maintain this after we leave?

Question nine changes the architecture more often than the other eight combined.`,
      published: false,
      publishedAt: null,
    },
  ];

  for (const post of posts) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: post,
      create: post,
    });
  }

  // ----------------------------------------------------------------- team
  const team = [
    {
      name: 'Arif Hossain',
      role: 'Principal consultant',
      bio: 'Fifteen years between operations floors and codebases. Runs discovery, argues about scope early, and stays for the launch.',
      focus: ['Discovery', 'ERP', 'Delivery'],
      email: 'arif@pinnaclemart.com',
      linkedin: 'https://www.linkedin.com/in/pinnaclemart',
      order: 1,
    },
    {
      name: 'Nusrat Jahan',
      role: 'Engineering lead',
      bio: 'Builds the services that carry the money and the stock. Particular about migrations, audit trails and tests that describe behaviour.',
      focus: ['NestJS', 'PostgreSQL', 'Architecture'],
      email: 'nusrat@pinnaclemart.com',
      linkedin: 'https://www.linkedin.com/in/pinnaclemart',
      order: 2,
    },
    {
      name: 'Tanvir Ahmed',
      role: 'Platform engineer',
      bio: 'Keeps deployments dull. Containerised environments, CI that fails loudly, and backups that have survived a restore drill.',
      focus: ['Next.js', 'AWS', 'CI/CD'],
      email: 'tanvir@pinnaclemart.com',
      linkedin: 'https://www.linkedin.com/in/pinnaclemart',
      order: 3,
    },
    {
      name: 'Farhana Rahman',
      role: 'Delivery manager',
      bio: 'Turns a scope into a sequence. Runs the fortnightly demo, tracks the decisions, and notices the risk three weeks before it lands.',
      focus: ['Planning', 'QA', 'Client communication'],
      email: 'farhana@pinnaclemart.com',
      linkedin: 'https://www.linkedin.com/in/pinnaclemart',
      order: 4,
    },
  ];

  for (const member of team) {
    const existing = await prisma.teamMember.findFirst({ where: { name: member.name } });
    if (existing) {
      await prisma.teamMember.update({ where: { id: existing.id }, data: { ...member, published: true } });
    } else {
      await prisma.teamMember.create({ data: { ...member, published: true } });
    }
  }

  // --------------------------------------------------------- testimonials
  const testimonials = [
    {
      quote:
        'Customers used to message us on social media just to ask which products were in stock and which stores carried them. Now the full catalogue, current offers and retail partners across Dhaka live in one clear storefront.',
      author: 'Kamrul Islam',
      role: 'Managing Director',
      company: 'German Butcher',
      order: 1,
    },
    {
      quote:
        'Our commercial and industrial clients needed proof of delivered capacity, not just brochures. The new site puts our completed megawatts, carbon impact and full renewable service range front and centre.',
      author: 'Mehedul',
      role: 'Director',
      company: 'Greenpac Energy',
      order: 2,
    },
    {
      quote:
        'Before this site, customers had to call or message us just to understand pricing and turnaround. Now they can review services, check price bands and send a quote request in minutes.',
      author: 'Sakib Ahmed',
      role: 'Founder',
      company: 'GP Print Shop',
      order: 3,
    },
    {
      quote:
        'Prospective students can finally compare all ten course tracks, see our instructors and read student feedback in Bengali and English without visiting the campus first.',
      author: 'Moniruzzaman',
      role: 'Founder & Principal',
      company: 'Mahi Computer',
      order: 4,
    },
    {
      quote:
        'Bike inventory and registration documents used to be scattered across spreadsheets and shared folders. Having every vehicle record and attached document in one sign-in-protected system saves our team hours every week.',
      author: 'Jobaer Ahmed',
      role: 'Operations Lead',
      company: 'Sawari BD',
      order: 5,
    },
    {
      quote:
        'Representing five international manufacturers meant our product line was always hard to present clearly online. Pinnacle Mart organised our entire catalogue so buyers can explore every brand and reach our team directly.',
      author: 'Tarek Sikder',
      role: 'Managing Director',
      company: 'Unitrend International',
      order: 6,
    },
  ];

  for (const testimonial of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { author: testimonial.author } });
    if (existing) {
      await prisma.testimonial.update({
        where: { id: existing.id },
        data: { ...testimonial, rating: 5, published: true },
      });
    } else {
      await prisma.testimonial.create({ data: { ...testimonial, rating: 5, published: true } });
    }
  }

  // Keep the three original sample testimonials as drafts so the real client list leads.
  await prisma.testimonial.updateMany({
    where: {
      author: {
        in: ['Rezaul Karim', 'Shahnaz Akter', 'Imran Chowdhury'],
      },
    },
    data: { published: false },
  });

  // --------------------------------------------------------------- clients
  const clients = [
    {
      name: 'German Butcher',
      sector: 'Food & retail',
      note: 'Online shop and product catalogue, with retail partners and a store locator.',
      linkUrl: '/work/german-butcher',
      order: 1,
    },
    {
      name: 'Mahi Computer',
      sector: 'Education',
      note: 'Course catalogue and admissions site for a training institute in Gulshan.',
      linkUrl: '/work/mahi-computer',
      order: 2,
    },
    {
      name: 'Unitrend International',
      sector: 'Printing & packaging',
      note: 'Corporate site and product catalogue for a distributor representing five manufacturers.',
      linkUrl: 'https://unitrendinternational.com',
      order: 3,
    },
    {
      name: 'GP Print Shop',
      sector: 'Printing & retail',
      note: 'Services, pricing and quote requests for a print shop in Cape Town.',
      linkUrl: '/work/gp-print-shop',
      order: 4,
    },
    {
      name: 'Tokyo Kitchen',
      sector: 'Hospitality',
      note: 'Bilingual launch site for a Japanese restaurant in Gulshan.',
      linkUrl: '/work/tokyo-kitchen',
      order: 5,
    },
    {
      name: 'Sawari BD',
      sector: 'Mobility',
      note: 'Inventory and document platform for a bike business.',
      linkUrl: '/work/sawari-documents',
      order: 6,
    },
    {
      name: 'Greenpac Energy',
      sector: 'Renewable energy',
      note: 'Corporate site for a solar and renewable energy company in Sylhet & Dhaka.',
      linkUrl: 'https://greenpacbd.org',
      order: 7,
    },
  ];

  for (const client of clients) {
    const existing = await prisma.client.findFirst({ where: { name: client.name } });
    if (existing) {
      await prisma.client.update({
        where: { id: existing.id },
        data: { ...client, published: true },
      });
    } else {
      await prisma.client.create({ data: { ...client, published: true } });
    }
  }

  // ----------------------------------------------------------- enquiries
  const inquiryCount = await prisma.inquiry.count();
  if (inquiryCount === 0) {
    const leads = [
      {
        name: 'Rakib Hasan',
        email: 'rakib.hasan@bluefinbd.com',
        company: 'Bluefin Foods',
        phone: '+880 1811-223344',
        service: 'Custom software',
        budget: 'BDT 15k – BDT 40k',
        message:
          'We distribute frozen food to about 300 outlets and track orders in WhatsApp plus a ledger. We need a proper order and delivery system before Ramadan.',
        status: InquiryStatus.NEW,
        createdAt: daysAgo(0, 9),
      },
      {
        name: 'Ayesha Siddiqua',
        email: 'ayesha@studioforma.co',
        company: 'Studio Forma',
        phone: '+880 1712-998877',
        service: 'Web platforms',
        budget: 'BDT 5k – BDT 15k',
        message:
          'Our architecture studio needs a portfolio site with a project admin panel, so the team can publish without emailing a developer. Dark and light mode both.',
        status: InquiryStatus.NEW,
        createdAt: daysAgo(1, 14),
      },
      {
        name: 'Daniel Okoye',
        email: 'd.okoye@meridianpay.io',
        company: 'Meridian Pay',
        phone: '+234 803 555 1212',
        service: 'Systems integration',
        budget: 'BDT 40k – BDT 100k',
        message:
          'We are launching in Bangladesh and need a local payment and reconciliation layer. Six corridors, partner files, and a compliance team that wants evidence attached to each case.',
        status: InquiryStatus.QUALIFIED,
        createdAt: daysAgo(2, 11),
      },
      {
        name: 'Sadia Islam',
        email: 'sadia@carepointbd.com',
        company: 'CarePoint Diagnostics',
        phone: '+880 1911-445566',
        service: 'Custom software',
        budget: 'BDT 15k – BDT 40k',
        message:
          'We want to extend our results portal with appointment scheduling and a doctor referral view. Current system was built in 2021 and works well, we just need the next phase.',
        status: InquiryStatus.QUALIFIED,
        createdAt: daysAgo(4, 15),
      },
      {
        name: 'Michael Chen',
        email: 'm.chen@northlinegroup.com',
        company: 'Northline Group',
        phone: '+65 8123 4455',
        service: 'Cloud & reliability',
        budget: 'Above BDT 100k',
        message:
          'Group-level request: three operating companies, three deployment setups. We want one CI/CD standard and a shared monitoring baseline, starting with the cold chain business.',
        status: InquiryStatus.CONTACTED,
        createdAt: daysAgo(5, 10),
      },
      {
        name: 'Parsa Rahmani',
        email: 'parsa@nobordistributors.ir',
        company: 'Nobord Distributors',
        phone: '+98 912 345 6789',
        service: 'Data & reporting',
        budget: 'BDT 5k – BDT 15k',
        message:
          'Sales and stock figures come from four branches and never agree. We need one dashboard the board will trust, and the definitions written down.',
        status: InquiryStatus.CONTACTED,
        createdAt: daysAgo(7, 16),
      },
      {
        name: 'Tahmid Rahman',
        email: 'tahmid@shohozlogistics.com',
        company: 'Shohoz Logistics',
        phone: '+880 1611-778899',
        service: 'Web platforms',
        budget: 'BDT 15k – BDT 40k',
        message:
          'Customer tracking portal for parcel delivery, integrated with our existing fleet system. Needs to work on cheap Android phones and intermittent connectivity.',
        status: InquiryStatus.WON,
        createdAt: daysAgo(9, 12),
      },
      {
        name: 'Laura Whitfield',
        email: 'laura@whitfieldassociates.co.uk',
        company: 'Whitfield Associates',
        phone: '+44 7700 900123',
        service: 'Custom software',
        budget: 'Under BDT 5k',
        message:
          'Small internal case management tool for a five-person consultancy. Probably too small for you, but worth asking.',
        status: InquiryStatus.LOST,
        createdAt: daysAgo(12, 13),
      },
    ];

    await prisma.inquiry.createMany({ data: leads });
  }

  // ------------------------------------------------------------- settings
  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteName: 'Pinnacle Mart',
      tagline: 'Software Engineering & IT Consultancy',
      email: 'hello@pinnaclemart.com',
      phone: '+880 1711-852202',
      address: 'Level 4, House 27, Road 11, Banani, Dhaka 1213',
      location: 'Banani, Dhaka',
      twitter: 'https://x.com/pinnaclemart',
      facebook: 'https://www.facebook.com/pinnaclemart',
      linkedin: 'https://www.linkedin.com/company/pinnaclemart',
      youtube: 'https://www.youtube.com/@pinnaclemart',
      aboutShort:
        'Pinnacle Mart is a software engineering and IT consultancy in Dhaka. We design, build and run the operational systems businesses depend on — internal software, customer platforms, integrations and the infrastructure underneath them.',
      foundedYear: 2016,
    },
  });

  // eslint-disable-next-line no-console
  console.log('Seed complete.');
  // eslint-disable-next-line no-console
  console.log('  Admin  · admin@pinnaclemart.com  / Admin@12345');
  // eslint-disable-next-line no-console
  console.log('  Editor · editor@pinnaclemart.com / Editor@12345');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
