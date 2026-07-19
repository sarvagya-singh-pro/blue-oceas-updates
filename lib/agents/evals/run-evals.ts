import { analyzeCompetitor } from '../competitor-intelligence';

async function runEvals() {
  console.log('--- Running Evals for Competitor Intelligence Agent ---');
  
  // Test Case 1: Nautilus Analytics (Should find signals based on our mock tools)
  console.log('\\nEvaluating: Nautilus Analytics');
  try {
    const result = await analyzeCompetitor('Nautilus Analytics');
    console.log('Result:', JSON.stringify(result, null, 2));
    
    if (result.confidence > 0.5 && result.signals.length >= 1) {
      console.log('✅ PASS: Found signals and generated high-confidence claim.');
    } else {
      console.log('❌ FAIL: Expected high confidence and signals.');
    }
  } catch (e) {
    console.error('❌ FAIL: Exception during evaluation', e);
  }

  // Test Case 2: Unknown Company (Should handle missing data gracefully)
  console.log('\\nEvaluating: Unknown Startup LLC');
  try {
    const result = await analyzeCompetitor('Unknown Startup LLC');
    console.log('Result:', JSON.stringify(result, null, 2));
    
    if (result.confidence < 0.2 || result.signals.length === 0) {
      console.log('✅ PASS: Handled lack of signals appropriately.');
    } else {
      console.log('❌ FAIL: Should have low confidence when no signals exist.');
    }
  } catch (e) {
    console.error('❌ FAIL: Exception during evaluation', e);
  }
}

runEvals().catch(console.error);
