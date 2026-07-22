#!/usr/bin/env node

/**
 * Quick Setup Verification Script
 * Checks if all files are in place and system is ready for activation
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Blue Ocean AI System Verification');
console.log('=====================================\n');

const requiredFiles = [
  // Core AI files (created)
  'lib/agents/real-data-orchestrator.ts',
  'lib/agents/vertex-ai-integration.ts', 
  'components/dashboard/real-dashboard-content.tsx',
  'app/api/intelligence/real-data/route.ts',
  
  // Setup files (created)
  'app/api/setup/auto-configure/route.ts',
  'components/setup/auto-setup-wizard.tsx',
  'app/(app)/setup/page.tsx',
  
  // Documentation
  'REAL_AI_SETUP.md',
  
  // Core existing files
  'lib/agents/unified-agent-system.ts',
  'app/(app)/dashboard/page.tsx',
  'package.json'
];

const optionalFiles = [
  '.env',
  '.kiro/auto-configuration.json'
];

let allGood = true;

console.log('1️⃣ Checking required files...');
for (const file of requiredFiles) {
  if (fs.existsSync(file)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ❌ ${file} - MISSING!`);
    allGood = false;
  }
}

console.log('\n2️⃣ Checking optional files...');
for (const file of optionalFiles) {
  if (fs.existsSync(file)) {
    console.log(`   ✅ ${file}`);
  } else {
    console.log(`   ⚠️ ${file} - Not found (will be created)`);
  }
}

console.log('\n3️⃣ Checking package.json dependencies...');
try {
  const pkg = JSON.parse(fs.readFileSync('package.json', 'utf-8'));
  const requiredDeps = [
    '@google/genai',
    '@clerk/nextjs',
    'next',
    'react',
    '@prisma/client'
  ];
  
  for (const dep of requiredDeps) {
    if (pkg.dependencies[dep]) {
      console.log(`   ✅ ${dep}: ${pkg.dependencies[dep]}`);
    } else {
      console.log(`   ❌ ${dep} - MISSING!`);
      allGood = false;
    }
  }
} catch (error) {
  console.log('   ❌ Error reading package.json');
  allGood = false;
}

console.log('\n4️⃣ Checking dashboard integration...');
try {
  const dashboardContent = fs.readFileSync('app/(app)/dashboard/page.tsx', 'utf-8');
  if (dashboardContent.includes('RealDashboardContent')) {
    console.log('   ✅ Dashboard updated to use real AI component');
  } else {
    console.log('   ⚠️ Dashboard still using old component');
  }
} catch (error) {
  console.log('   ❌ Error checking dashboard');
}

console.log('\n5️⃣ Checking unified agent system...');
try {
  const agentContent = fs.readFileSync('lib/agents/unified-agent-system.ts', 'utf-8');
  if (agentContent.includes('FREE News Collection') && agentContent.includes('duckduckgo-free')) {
    console.log('   ✅ Free data sources configured');
  } else {
    console.log('   ⚠️ Free data sources may need configuration');
  }
} catch (error) {
  console.log('   ❌ Error checking agent system');
}

console.log('\n' + '='.repeat(50));

if (allGood) {
  console.log('🎉 SYSTEM READY!');
  console.log('\n📋 Next Steps:');
  console.log('   1. Run: npm run dev');
  console.log('   2. Go to: http://localhost:3000/setup');
  console.log('   3. Click "Auto-Setup Real AI"');
  console.log('   4. Wait 2 minutes for activation');
  console.log('   5. Check dashboard for real data');
  
  console.log('\n🚀 OR use the quick dashboard button:');
  console.log('   1. Run: npm run dev');
  console.log('   2. Go to dashboard');
  console.log('   3. Click "Auto-Setup Real AI (2 minutes)"');
  
} else {
  console.log('❌ SYSTEM NOT READY');
  console.log('\n🔧 Issues found:');
  console.log('   - Some required files are missing');
  console.log('   - Run the setup commands again');
  console.log('   - Check that all files were created properly');
}

console.log('\n💡 For help:');
console.log('   - Check REAL_AI_SETUP.md for detailed instructions');
console.log('   - All files should be in your project directory');
console.log('   - Contact support if files are missing');

console.log('\n🔍 System Summary:');
console.log(`   - Required files: ${requiredFiles.filter(f => fs.existsSync(f)).length}/${requiredFiles.length}`);
console.log(`   - Optional files: ${optionalFiles.filter(f => fs.existsSync(f)).length}/${optionalFiles.length}`);
console.log(`   - Status: ${allGood ? '✅ READY' : '❌ NEEDS SETUP'}`);

console.log('\n=====================================');
console.log('End of verification\n');