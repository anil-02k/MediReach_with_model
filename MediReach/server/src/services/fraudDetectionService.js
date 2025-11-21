import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the model file and Python script
// Model is at: model/donation_fraud_model_mediReach.pkl (relative to workspace root)
// From server/src/services/, go up to workspace root: ../../../../
const WORKSPACE_ROOT = path.resolve(__dirname, '../../../..');
const MODEL_PATH = path.join(WORKSPACE_ROOT, 'model', 'donation_fraud_model_mediReach.pkl');
const PYTHON_SCRIPT = path.join(__dirname, 'fraudDetectionService.py');

/**
 * Detects fraud in donation requests using the trained ML model
 * @param {Object} donationData - Donation data to check
 * @param {number} donationData.donor_id - Donor user ID
 * @param {number} donationData.ngo_id - NGO user ID
 * @param {number} donationData.medicine_id - Medicine ID
 * @param {number|null} donationData.drive_id - Drive ID (can be null)
 * @param {number} donationData.quantity_donated - Quantity being donated
 * @param {string} donationData.status - Donation status (default: 'pending')
 * @returns {Promise<Object>} Fraud detection result with is_fraud (boolean) and fraud_score (0-1)
 */
export const detectFraud = async (donationData) => {
    try {
        // Prepare data in the same format as training
        const features = {
            donor_id: donationData.donor_id,
            ngo_id: donationData.ngo_id,
            medicine_id: donationData.medicine_id,
            drive_id: donationData.drive_id !== null && donationData.drive_id !== undefined ? donationData.drive_id : -1,
            quantity_donated: parseInt(donationData.quantity_donated) || 0,
            status: donationData.status || 'pending'
        };

        // Execute Python script
        const inputJson = JSON.stringify(features);
        const command = `python "${PYTHON_SCRIPT}" "${inputJson}" "${MODEL_PATH}"`;
        
        const { stdout, stderr } = await execAsync(command);
        
        if (stderr && !stderr.includes('Warning') && stderr.trim() !== '') {
            console.error('Python script stderr:', stderr);
        }

        const result = JSON.parse(stdout.trim());
        
        if (result.error) {
            console.error('Fraud detection error:', result.error);
            // Return default safe result if model fails
            return {
                is_fraud: false,
                fraud_score: 0,
                error: result.error
            };
        }

        return result;

    } catch (error) {
        console.error('Fraud detection service error:', error);
        // Return default safe result if service fails
        return {
            is_fraud: false,
            fraud_score: 0,
            error: error.message
        };
    }
};

