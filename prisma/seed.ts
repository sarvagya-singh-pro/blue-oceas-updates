import "dotenv/config";
import { PrismaClient } from '@prisma/client'
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";

// Create a standalone PrismaClient for seeding with proper Prisma 7.x config
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is not set. Please set it in your .env file or environment.");
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000,
  max: 10,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({
  adapter,
  log: ["error"],
});

async function main() {
  console.log('Seeding database...')

  // ── 1. Users ──────────────────────────────────────────────────────────────
  const alex = await prisma.user.upsert({
    where: { email: 'alex@acme.com' },
    update: {},
    create: {
      email: 'alex@acme.com',
      clerkId: 'clerk-user-1',
      name: 'Alex Chen',
      role: 'ADMIN',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    },
  })

  const sarah = await prisma.user.upsert({
    where: { email: 'sarah@acme.com' },
    update: {},
    create: {
      email: 'sarah@acme.com',
      clerkId: 'clerk-user-2',
      name: 'Sarah Johnson',
      role: 'MEMBER',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    },
  })

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@blueocean.io' },
    update: {},
    create: {
      email: 'demo@blueocean.io',
      clerkId: 'clerk-user-3',
      name: 'Demo User',
      role: 'MEMBER',
    },
  })

  // ── 2. Organizations ──────────────────────────────────────────────────────
  const acme = await prisma.organization.upsert({
    where: { clerkOrgId: 'clerk-org-1' },
    update: {},
    create: {
      clerkOrgId: 'clerk-org-1',
      name: 'Acme Corporation',
      slug: 'acme',
      plan: 'GROWTH',
    },
  })

  const demoOrg = await prisma.organization.upsert({
    where: { clerkOrgId: 'clerk-org-2' },
    update: {},
    create: {
      clerkOrgId: 'clerk-org-2',
      name: 'Blue Ocean Demo',
      slug: 'demo',
      plan: 'STARTER',
    },
  })

  // ── 3. Organization Members ───────────────────────────────────────────────
  await prisma.organizationMember.upsert({
    where: { userId_organizationId: { userId: alex.id, organizationId: acme.id } },
    update: {},
    create: { userId: alex.id, organizationId: acme.id, role: 'ADMIN' },
  })
  await prisma.organizationMember.upsert({
    where: { userId_organizationId: { userId: sarah.id, organizationId: acme.id } },
    update: {},
    create: { userId: sarah.id, organizationId: acme.id, role: 'MEMBER' },
  })
  await prisma.organizationMember.upsert({
    where: { userId_organizationId: { userId: demoUser.id, organizationId: demoOrg.id } },
    update: {},
    create: { userId: demoUser.id, organizationId: demoOrg.id, role: 'ADMIN' },
  })

  // ── 4. Workspaces ─────────────────────────────────────────────────────────
  const wsAcme = await prisma.workspace.upsert({
    where: { id: 'ws-1' },
    update: {},
    create: {
      id: 'ws-1',
      companyId: 'comp-acme-workspace',
      organizationId: acme.id,
      name: 'Acme Corporation',
      industry: 'Enterprise AI Analytics',
      website: 'https://acme-corp.example.com',
      stage: 'Series B',
      country: 'USA',
      teamSize: '89',
      revenue: '$12.4M',
      growth: '+34%',
      customers: '1,247',
    },
  })

  const wsDemo = await prisma.workspace.upsert({
    where: { id: 'ws-2' },
    update: {},
    create: {
      id: 'ws-2',
      companyId: 'comp-demo-workspace',
      organizationId: demoOrg.id,
      name: 'Blue Ocean Demo',
      industry: 'Competitive Intelligence',
      website: 'https://blueocean-demo.example.com',
      stage: 'Seed',
      country: 'USA',
      teamSize: '12',
      revenue: '$1.2M',
      growth: '+89%',
      customers: '42',
    },
  })

  // ── 5. Competitors ────────────────────────────────────────────────────────
  const competitors = [
    {
      id: 'comp-1',
      workspaceId: wsAcme.id,
      companyId: wsAcme.companyId!,
      name: 'Nautilus Analytics',
      domain: 'nautilus.ai',
      description: 'Enterprise analytics platform with AI-powered insights',
      threatScore: 82,
      growth: 34,
      logo: 'https://api.dicebear.com/7.x/identicon/svg?seed=nautilus',
      overview: 'Nautilus Analytics is a leading enterprise analytics platform that provides AI-powered business intelligence solutions. They recently dropped prices 12% on their core enterprise suite, signaling an aggressive push for market share.',
      products: 'Core Analytics Suite (flagship), Nautilus ML (AI/ML platform), Nautilus Stream (real-time analytics), Data Connect (ETL pipeline)',
      pricing: 'Enterprise: $15k/mo (recently reduced from $17k), Business: $8k/mo, Startup: $2k/mo. New 12% discount on annual enterprise contracts.',
      funding: 'Series C - $120M (Jul 2026) led by Sequoia Capital. Total raised: $280M. Previous rounds: Series B $80M (2024), Series A $45M (2022), Seed $12M (2020).',
      hiring: 'Actively hiring: 12 open positions including Senior ML Engineer, Product Manager - Analytics, Enterprise Sales Director (3 roles), Solutions Architect (2 roles). 45 new hires in Q2 2026.',
      news: 'Jul 15: Launched new real-time analytics dashboard. Jul 10: Announced partnership with Snowflake. Jun 28: Hired former Tableau VP as Chief Product Officer. Jun 15: Price reduction announced.',
      timelineEntries: [
        { date: '2026-07-15', title: 'Real-time Analytics Launch', description: 'Launched new real-time streaming analytics dashboard with sub-second latency', type: 'product' },
        { date: '2026-07-10', title: 'Snowflake Partnership', description: 'Strategic partnership announced for native Snowflake integration', type: 'partnership' },
        { date: '2026-07-01', title: 'Price Reduction', description: '12% price drop on enterprise tier to capture mid-market', type: 'pricing' },
        { date: '2026-06-28', title: 'CPO Appointment', description: 'Hired former Tableau VP as Chief Product Officer', type: 'hiring' },
        { date: '2026-06-15', title: 'Series C Close', description: 'Closed $120M Series C led by Sequoia Capital', type: 'funding' },
      ],
    },
    {
      id: 'comp-2',
      workspaceId: wsAcme.id,
      companyId: wsAcme.companyId!,
      name: 'Vertex AI Systems',
      domain: 'vertexai.io',
      description: 'ML infrastructure and model deployment platform',
      threatScore: 71,
      growth: 28,
      logo: 'https://api.dicebear.com/7.x/identicon/svg?seed=vertex',
      overview: 'Vertex AI Systems provides end-to-end ML infrastructure for deploying and managing machine learning models at scale. They recently hired 23 engineers from Google DeepMind, significantly boosting their AI research capabilities.',
      products: 'Vertex ML Platform (core), Model Registry, Feature Store, AutoML Studio, Vertex Edge (edge deployment)',
      pricing: 'Platform: $10k/mo base + compute. Enterprise: Custom pricing. New "Vertex Start" program for SMBs at $1k/mo.',
      funding: 'Series B - $45M (Jul 2026) led by Accel. Total raised: $75M. Previous: Series A $22M (2024), Seed $8M (2023).',
      hiring: '23 engineers hired from Google DeepMind in past 30 days. Total open positions: 8 including ML Research Scientist, Infrastructure Engineer (3 roles), Developer Advocate.',
      news: 'Jul 17: Hired 23 engineers from Google DeepMind. Jul 5: Launched Vertex Edge for edge deployment. Jun 20: Series B announcement. Jun 10: New AutoML Studio beta release.',
      timelineEntries: [
        { date: '2026-07-17', title: 'DeepMind Hiring Spree', description: 'Hired 23 engineers from Google DeepMind, strengthening AI research team by 40%', type: 'hiring' },
        { date: '2026-07-05', title: 'Vertex Edge Launch', description: 'Launched edge deployment solution for IoT and mobile ML inference', type: 'product' },
        { date: '2026-06-20', title: 'Series B Close', description: 'Closed $45M Series B led by Accel', type: 'funding' },
        { date: '2026-06-10', title: 'AutoML Studio Beta', description: 'Released beta of no-code AutoML platform for business analysts', type: 'product' },
      ],
    },
    {
      id: 'comp-3',
      workspaceId: wsAcme.id,
      companyId: wsAcme.companyId!,
      name: 'Quantum Labs',
      domain: 'quantumlabs.com',
      description: 'Quantum computing research and commercial applications',
      threatScore: 45,
      growth: 52,
      logo: 'https://api.dicebear.com/7.x/identicon/svg?seed=quantum',
      overview: 'Quantum Labs is at the forefront of quantum computing research with commercial applications in optimization and cryptography. Their rapid growth in the quantum space presents a potential long-term competitive threat.',
      products: 'Quantum Cloud (QCaaS), Quantum Optimizer, Quantum Security Suite, Research Platform',
      pricing: 'Quantum Cloud: $5k/mo for HPC access. Enterprise: Custom pricing for dedicated quantum processors.',
      funding: 'Series C - $120M (Jul 2026) led by Sequoia Capital. Total raised: $200M.',
      hiring: '15 open positions: Quantum Algorithm Researcher (5), Quantum Hardware Engineer (3), Cloud Infrastructure Engineer (4), Product Manager (2).',
      news: 'Jul 18: Closed $120M Series C. Jul 1: Achieved 1000-qubit milestone. Jun 15: Launched Quantum Cloud public beta.',
      timelineEntries: [
        { date: '2026-07-18', title: 'Series C Funding', description: 'Closed $120M Series C led by Sequoia Capital at $1.2B valuation', type: 'funding' },
        { date: '2026-07-01', title: '1000-Qubit Milestone', description: 'Achieved 1000-qubit stability milestone, 3x improvement over previous generation', type: 'product' },
        { date: '2026-06-15', title: 'Quantum Cloud Beta', description: 'Launched public beta of Quantum Computing as a Service platform', type: 'product' },
      ],
    },
    {
      id: 'comp-4',
      workspaceId: wsAcme.id,
      companyId: wsAcme.companyId!,
      name: 'Nebula AI',
      domain: 'nebula.ai',
      description: 'Early-stage AI tooling for SMB analytics',
      threatScore: 38,
      growth: 67,
      logo: 'https://api.dicebear.com/7.x/identicon/svg?seed=nebula',
      overview: 'Nebula AI is an early-stage startup building AI-powered analytics tools specifically for SMBs. Their rapid growth and Y Combinator backing make them a potential future competitor in the mid-market segment.',
      products: 'Nebula Insights (analytics dashboard), Nebula Predict (forecasting), Nebula Connect (data integration)',
      pricing: 'Starter: $99/mo, Business: $499/mo, Enterprise: Custom. Free tier available for up to 3 users.',
      funding: 'Seed - $4.5M (Jul 2026) from Y Combinator. Total raised: $4.5M.',
      hiring: '6 open positions: Full-stack Engineer (2), ML Engineer, Product Designer, Sales Lead, Customer Success Manager.',
      news: 'Jul 17: Raised $4.5M Seed from Y Combinator. Jul 1: Launched Nebula Predict forecasting tool. Jun 15: Reached 1,000 active SMB customers.',
      timelineEntries: [
        { date: '2026-07-17', title: 'Seed Funding', description: 'Raised $4.5M Seed round from Y Combinator', type: 'funding' },
        { date: '2026-07-01', title: 'Nebula Predict Launch', description: 'Launched AI-powered forecasting tool for SMBs', type: 'product' },
        { date: '2026-06-15', title: '1K Customer Milestone', description: 'Reached 1,000 active SMB customers on the platform', type: 'other' },
      ],
    },
  ]

  for (const comp of competitors) {
    await prisma.competitor.upsert({
      where: { id: comp.id },
      update: comp,
      create: comp,
    })
  }

  // ── 6. Watchlists ─────────────────────────────────────────────────────────
  const watchlists = [
    { id: 'wl-1', name: 'Direct Competitors', workspaceId: wsAcme.id, companyId: wsAcme.companyId!, competitorIds: ['comp-1', 'comp-2'] },
    { id: 'wl-2', name: 'Funding Targets', workspaceId: wsAcme.id, companyId: wsAcme.companyId!, competitorIds: ['comp-3'] },
    { id: 'wl-3', name: 'Partnership Leads', workspaceId: wsAcme.id, companyId: wsAcme.companyId!, competitorIds: ['comp-4'] },
  ]

  for (const wl of watchlists) {
    await prisma.watchlist.upsert({
      where: { id: wl.id },
      update: { name: wl.name, workspaceId: wl.workspaceId, companyId: wl.companyId },
      create: { id: wl.id, name: wl.name, workspaceId: wl.workspaceId, companyId: wl.companyId },
    })
    for (const cId of wl.competitorIds) {
      await prisma.watchlistItem.upsert({
        where: {
          watchlist_competitor_unique: { watchlistId: wl.id, competitorId: cId },
        },
        update: {},
        create: { watchlistId: wl.id, competitorId: cId, itemType: 'COMPETITOR' },
      })
    }
  }

  // ── 7. Notifications ──────────────────────────────────────────────────────
  const notifications = [
    {
      id: 'notif-1',
      type: 'COMPETITOR' as const,
      message: 'Nautilus Analytics dropped prices 12% on core suite',
      read: false,
      userId: alex.id,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: 'notif-2',
      type: 'FUNDING' as const,
      message: 'Quantum Labs closed $120M Series C led by Sequoia',
      read: false,
      userId: alex.id,
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    },
    {
      id: 'notif-3',
      type: 'TREND' as const,
      message: 'AI Infrastructure search volume up 42% this week',
      read: true,
      userId: alex.id,
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
    {
      id: 'notif-4',
      type: 'AI' as const,
      message: 'New opportunity identified: EU compliance tooling gap',
      read: false,
      userId: alex.id,
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    },
    {
      id: 'notif-5',
      type: 'COMPETITOR' as const,
      message: 'Vertex AI hired 23 engineers from Google DeepMind',
      read: true,
      userId: alex.id,
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    },
    {
      id: 'notif-6',
      type: 'FUNDING' as const,
      message: 'Nebula AI raised $4.5M Seed from Y Combinator',
      read: true,
      userId: alex.id,
      createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
    },
    {
      id: 'notif-7',
      type: 'COMPETITOR' as const,
      message: 'Nautilus Analytics launched new real-time dashboard feature',
      read: false,
      userId: sarah.id,
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    {
      id: 'notif-8',
      type: 'AI' as const,
      message: 'Market analysis: Mid-market analytics gap identified as $4.2B opportunity',
      read: false,
      userId: alex.id,
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
    },
  ]

  for (const n of notifications) {
    await prisma.notification.upsert({
      where: { id: n.id },
      update: n,
      create: n,
    })
  }

  console.log('Database seeded successfully')
  console.log(`  Users: ${await prisma.user.count()}`)
  console.log(`  Organizations: ${await prisma.organization.count()}`)
  console.log(`  Workspaces: ${await prisma.workspace.count()}`)
  console.log(`  Competitors: ${await prisma.competitor.count()}`)
  console.log(`  Watchlists: ${await prisma.watchlist.count()}`)
  console.log(`  Watchlist Items: ${await prisma.watchlistItem.count()}`)
  console.log(`  Notifications: ${await prisma.notification.count()}`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })