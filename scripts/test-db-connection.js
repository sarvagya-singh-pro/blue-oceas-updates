require('dotenv').config({ path: '.env' });
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

async function testConnection() {
  console.log('DATABASE_URL:', process.env.DATABASE_URL?.replace(/:[^@]*@/, ':****@'));
  
  try {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      max: 10,
    });
    const adapter = new PrismaPg(pool);
    
    const prisma = new PrismaClient({
      adapter,
      log: ['query', 'error', 'warn'],
    });

    console.log('Connecting to database...');
    await prisma.$connect();
    console.log('✓ Connected successfully');

    console.log('\nTesting simple raw query...');
    const start = Date.now();
    const result = await prisma.$queryRaw`SELECT 1 as test`;
    console.log(`✓ Raw query succeeded in ${Date.now() - start}ms:`, result);

    console.log('\nTesting simple findMany on workspaces...');
    const wsStart = Date.now();
    const workspaces = await prisma.workspace.findMany({
      take: 1,
    });
    console.log(`✓ Workspace findMany succeeded in ${Date.now() - wsStart}ms:`, workspaces);

    console.log('\nTesting findFirst WITHOUT include...');
    const findStart = Date.now();
    const workspaceNoInclude = await prisma.workspace.findFirst({
      where: { organizationId: 'cmrribv7p0003r63m60pu9lv1' },
    });
    console.log(`✓ findFirst (no include) succeeded in ${Date.now() - findStart}ms:`, workspaceNoInclude);

    console.log('\nTesting findFirst WITH include...');
    const findWithIncludeStart = Date.now();
    const workspaceWithInclude = await prisma.workspace.findFirst({
      where: { organizationId: 'cmrribv7p0003r63m60pu9lv1' },
      include: {
        competitors: true,
        watchlists: true,
      },
    });
    console.log(`✓ findFirst (with include) succeeded in ${Date.now() - findWithIncludeStart}ms:`, workspaceWithInclude);
    
    await prisma.$disconnect();
    await pool.end();
  } catch (error) {
    console.error('✗ Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testConnection();