# Testing Fraud Detection Integration

This guide will help you test the fraud detection model integration in MediReach.

## Prerequisites

1. **Backend Server Running**
   ```bash
   cd MediReach/server
   npm install
   npm start
   # or npm run dev for auto-reload
   ```

2. **Frontend Running**
   ```bash
   cd MediReach/client
   npm install
   npm start
   ```

3. **Python Dependencies Installed**
   ```bash
   pip install pandas scikit-learn numpy
   ```

4. **Verify Model File**
   - Check that `model/donation_fraud_model_mediReach.pkl` exists

## Testing Methods

### Method 1: Test Python Script Directly (Quick Verification)

Test the Python fraud detection script independently:

```bash
cd MediReach/server/src/services
python fraudDetectionService.py '{"donor_id": 1, "ngo_id": 2, "medicine_id": 3, "drive_id": 4, "quantity_donated": 10, "status": "pending"}' "../../../../model/donation_fraud_model_mediReach.pkl"
```

Expected output:
```json
{"is_fraud": false, "fraud_score": 0.1234}
```

Or with fraud detected:
```json
{"is_fraud": true, "fraud_score": 0.8765}
```

### Method 2: Test Through Backend API (Recommended)

#### Step 1: Get Authentication Token

1. **Login as Individual User** (Donor):
   ```bash
   # Using curl or Postman
   POST http://YOUR_SERVER_IP:5000/api/auth/login
   Body:
   {
     "email": "donor@example.com",
     "password": "password123"
   }
   ```
   
   Copy the `token` from response.

2. **Login as NGO User**:
   ```bash
   POST http://YOUR_SERVER_IP:5000/api/auth/login
   Body:
   {
     "email": "ngo@example.com",
     "password": "password123"
   }
   ```

#### Step 2: Get Medicine ID

```bash
GET http://YOUR_SERVER_IP:5000/api/medicine
Headers: Authorization: Bearer YOUR_DONOR_TOKEN
```

Note down a `medicine_id` from an active medicine.

#### Step 3: Get NGO ID and Drive ID

```bash
GET http://YOUR_SERVER_IP:5000/api/donation/drives
Headers: Authorization: Bearer YOUR_DONOR_TOKEN
```

Note down an `ngo_id` and optionally a `drive_id`.

#### Step 4: Create a Donation (Test Fraud Detection)

```bash
POST http://YOUR_SERVER_IP:5000/api/donation/create
Headers: 
  Authorization: Bearer YOUR_DONOR_TOKEN
  Content-Type: application/json
Body:
{
  "ngo_id": 2,
  "medicine_id": 1,
  "drive_id": null,
  "quantity_donated": 5,
  "notes": "Test donation"
}
```

**Check Response:**
```json
{
  "success": true,
  "message": "Donation request created successfully",
  "data": {
    "donationId": 123,
    "fraudDetection": {
      "is_fraud": false,
      "fraud_score": 0.1234,
      "fraud_percentage": 12
    }
  }
}
```

If fraud is detected:
```json
{
  "success": true,
  "message": "Donation request created successfully. ⚠️ Fraud risk detected - please review carefully.",
  "data": {
    "donationId": 123,
    "fraudDetection": {
      "is_fraud": true,
      "fraud_score": 0.85,
      "fraud_percentage": 85
    }
  }
}
```

#### Step 5: Verify Fraud Warning in Notifications (NGO Side)

```bash
GET http://YOUR_SERVER_IP:5000/api/notifications
Headers: Authorization: Bearer YOUR_NGO_TOKEN
```

Look for notification with fraud warning:
```
"message": "Medicine Name donation request from donor@example.com [⚠️ FRAUD RISK: 85.0%]"
```

#### Step 6: Check Donations with Fraud Indicators (NGO Side)

```bash
GET http://YOUR_SERVER_IP:5000/api/donation/requests
Headers: Authorization: Bearer YOUR_NGO_TOKEN
```

Look for donations with:
```json
{
  "id": 123,
  "fraud_risk": true,
  "fraud_percentage": 85,
  ...
}
```

### Method 3: Test Through Frontend (Full User Flow)

#### For Individual Users (Donors):

1. **Login** as an individual user
2. **Navigate** to "Donate Medicine" screen
3. **Select a medicine** from your inventory
4. **Click "Donate"** button
5. **Select an NGO** or fill in donation details
6. **Submit the donation**

**Expected Behavior:**
- If fraud detected: Alert shows "⚠️ Fraud Risk Detected" with fraud percentage
- If no fraud: Normal success message

#### For NGO Users:

1. **Login** as an NGO user
2. **Check Notifications:**
   - New donation requests should show fraud warnings if detected
   - Example: `"Medicine donation request from user@example.com [⚠️ FRAUD RISK: 75.0%]"`

3. **Navigate** to "Donation Requests" screen
4. **Look for Fraud Warning Banners:**
   - Orange warning banner on donation cards
   - Shows: `⚠️ FRAUD RISK DETECTED (75%)`

### Method 4: Test Edge Cases

#### Test 1: Null Drive ID
```json
{
  "ngo_id": 2,
  "medicine_id": 1,
  "drive_id": null,
  "quantity_donated": 10,
  "notes": "Test without drive"
}
```

#### Test 2: High Quantity (Potential Fraud Pattern)
```json
{
  "ngo_id": 2,
  "medicine_id": 1,
  "drive_id": null,
  "quantity_donated": 1000,
  "notes": "Very high quantity"
}
```

#### Test 3: Same Donor Multiple Times (Pattern Detection)
Create multiple donations from the same donor to the same NGO quickly.

## Debugging

### Check Backend Logs

When creating a donation, check server console for:

```
=== Create Donation Request ===
...
Fraud detection service error: [any errors]
```

### Common Issues

#### 1. Model File Not Found
**Error:** `Model file not found at ...`

**Solution:**
- Verify model path in `fraudDetectionService.js`
- Check model file exists at: `model/donation_fraud_model_mediReach.pkl`

#### 2. Python Module Not Found
**Error:** `ModuleNotFoundError: No module named 'pandas'`

**Solution:**
```bash
pip install pandas scikit-learn numpy
```

#### 3. Python Command Not Found
**Error:** `python: command not found`

**Solution:**
- Use `python3` instead of `python`
- Update `fraudDetectionService.js` line 40:
  ```javascript
  const command = `python3 "${PYTHON_SCRIPT}" "${inputJson}" "${MODEL_PATH}"`;
  ```

#### 4. Permission Denied
**Error:** Permission denied when executing Python script

**Solution (Linux/Mac):**
```bash
chmod +x MediReach/server/src/services/fraudDetectionService.py
```

#### 5. Feature Mismatch
**Error:** Model prediction fails or returns unexpected results

**Solution:**
- Verify input data format matches training data
- Check status one-hot encoding
- Verify drive_id handling (-1 for null)

### Enable Detailed Logging

To see more detailed fraud detection logs, check:

1. **Backend Console:**
   - Look for fraud detection service calls
   - Check for any error messages

2. **Python Script Output:**
   - The script prints JSON to stdout
   - Any errors are included in the error field

## Verification Checklist

- [ ] Python script runs independently
- [ ] Backend server starts without errors
- [ ] Creating donation returns fraud detection result
- [ ] Fraud warnings appear in notifications (NGO)
- [ ] Fraud banners appear on donation cards (NGO)
- [ ] Donor sees fraud alert when detected
- [ ] Donation creation still works if fraud detection fails
- [ ] Multiple donations can be created successfully

## Sample Test Cases

### Test Case 1: Normal Donation (No Fraud)
```
Input:
  donor_id: 1
  ngo_id: 2
  medicine_id: 3
  drive_id: 4
  quantity_donated: 5
  status: pending

Expected: is_fraud = false, low fraud_score
```

### Test Case 2: Suspicious Donation (Fraud Detected)
```
Input:
  donor_id: 1
  ngo_id: 2
  medicine_id: 3
  drive_id: -1 (no drive)
  quantity_donated: 1000 (very high)
  status: pending

Expected: is_fraud = true, high fraud_score
```

### Test Case 3: Edge Case (Null Drive)
```
Input:
  donor_id: 1
  ngo_id: 2
  medicine_id: 3
  drive_id: null
  quantity_donated: 10
  status: pending

Expected: Works correctly (drive_id converted to -1)
```

## Automated Testing Script

You can create a simple test script:

```javascript
// test-fraud-detection.js
import { detectFraud } from './server/src/services/fraudDetectionService.js';

async function testFraudDetection() {
  const testCases = [
    {
      donor_id: 1,
      ngo_id: 2,
      medicine_id: 3,
      drive_id: 4,
      quantity_donated: 5,
      status: 'pending'
    },
    {
      donor_id: 1,
      ngo_id: 2,
      medicine_id: 3,
      drive_id: null,
      quantity_donated: 1000,
      status: 'pending'
    }
  ];

  for (const testCase of testCases) {
    console.log('\nTesting:', testCase);
    const result = await detectFraud(testCase);
    console.log('Result:', result);
  }
}

testFraudDetection();
```

Run with:
```bash
cd MediReach
node test-fraud-detection.js
```

## Next Steps

1. Test with real user accounts
2. Monitor fraud detection results
3. Adjust fraud thresholds if needed
4. Collect feedback from users
5. Review false positives/negatives

