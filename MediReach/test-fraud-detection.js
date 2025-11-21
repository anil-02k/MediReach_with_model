/**
 * Simple test script for fraud detection service
 * Run from project root: node test-fraud-detection.js
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PYTHON_SCRIPT = path.join(__dirname, 'server', 'src', 'services', 'fraudDetectionService.py');
const MODEL_PATH = path.join(__dirname, 'model', 'donation_fraud_model_mediReach.pkl');

async function testFraudDetection() {
  console.log('🧪 Testing Fraud Detection Service\n');
  console.log('Python Script:', PYTHON_SCRIPT);
  console.log('Model Path:', MODEL_PATH);
  console.log('\n' + '='.repeat(60) + '\n');

  const testCases = [
    {
      name: 'Normal Donation',
      data: {
        donor_id: 1,
        ngo_id: 2,
        medicine_id: 3,
        drive_id: 4,
        quantity_donated: 5,
        status: 'pending'
      }
    },
    {
      name: 'Donation Without Drive',
      data: {
        donor_id: 1,
        ngo_id: 2,
        medicine_id: 3,
        drive_id: null,
        quantity_donated: 10,
        status: 'pending'
      }
    },
    {
      name: 'High Quantity Donation',
      data: {
        donor_id: 1,
        ngo_id: 2,
        medicine_id: 3,
        drive_id: 5,
        quantity_donated: 1000,
        status: 'pending'
      }
    },
    {
      name: 'Different Status',
      data: {
        donor_id: 2,
        ngo_id: 3,
        medicine_id: 4,
        drive_id: -1,
        quantity_donated: 20,
        status: 'approved'
      }
    }
  ];

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    console.log(`Test ${i + 1}: ${testCase.name}`);
    console.log('Input:', JSON.stringify(testCase.data, null, 2));

    try {
      const inputJson = JSON.stringify(testCase.data);
      const command = `python "${PYTHON_SCRIPT}" "${inputJson}" "${MODEL_PATH}"`;
      
      const { stdout, stderr } = await execAsync(command);
      
      if (stderr && !stderr.includes('Warning') && stderr.trim() !== '') {
        console.error('⚠️  Python stderr:', stderr);
      }

      const result = JSON.parse(stdout.trim());
      
      if (result.error) {
        console.error('❌ Error:', result.error);
      } else {
        console.log('✅ Result:');
        console.log('   - Is Fraud:', result.is_fraud ? '⚠️ YES' : '✅ NO');
        console.log('   - Fraud Score:', result.fraud_score);
        console.log('   - Fraud Percentage:', (result.fraud_score * 100).toFixed(2) + '%');
      }
    } catch (error) {
      console.error('❌ Test failed:', error.message);
      if (error.message.includes('python')) {
        console.error('   💡 Tip: Try using "python3" instead of "python"');
      }
    }

    console.log('\n' + '-'.repeat(60) + '\n');
  }

  console.log('✨ Testing complete!\n');
  console.log('💡 Next steps:');
  console.log('   1. Start backend server: cd server && npm start');
  console.log('   2. Test through API using curl or Postman');
  console.log('   3. Test through frontend app');
}

// Check if Python is available
async function checkPython() {
  try {
    await execAsync('python --version');
    return 'python';
  } catch {
    try {
      await execAsync('python3 --version');
      return 'python3';
    } catch {
      return null;
    }
  }
}

// Run tests
(async () => {
  const pythonCmd = await checkPython();
  if (!pythonCmd) {
    console.error('❌ Python not found! Please install Python 3.x');
    process.exit(1);
  }
  
  // Update command to use detected Python
  const originalExec = execAsync;
  global.pythonCommand = pythonCmd;
  
  await testFraudDetection();
})();

