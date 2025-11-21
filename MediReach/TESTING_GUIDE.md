# Quick Testing Guide - Fraud Detection

## 🚀 Quick Start Testing

### 1. Verify Python Setup (30 seconds)

```bash
python --version
# or
python3 --version
```

Install dependencies if needed:
```bash
pip install pandas scikit-learn numpy
```

### 2. Test Python Script Directly (1 minute)

```bash
cd "MediReach/server/src/services"
python fraudDetectionService.py '{"donor_id":1,"ngo_id":2,"medicine_id":3,"drive_id":4,"quantity_donated":5,"status":"pending"}' "../../../../model/donation_fraud_model_mediReach.pkl"
```

**Expected Output:**
```json
{"is_fraud": false, "fraud_score": 0.1234}
```

✅ If you see JSON output → Python script works!

### 3. Run Automated Test Script (2 minutes)

```bash
cd "MediReach"
node test-fraud-detection.js
```

This will test multiple scenarios automatically.

### 4. Test Through Backend API (5 minutes)

#### Start Backend:
```bash
cd MediReach/server
npm start
```

#### Create a Test Donation:

**Using curl:**
```bash
curl -X POST http://localhost:5000/api/donation/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "ngo_id": 2,
    "medicine_id": 1,
    "drive_id": null,
    "quantity_donated": 10,
    "notes": "Test donation"
  }'
```

**Using Postman:**
1. POST to `http://localhost:5000/api/donation/create`
2. Headers: `Authorization: Bearer YOUR_TOKEN`
3. Body (JSON):
   ```json
   {
     "ngo_id": 2,
     "medicine_id": 1,
     "drive_id": null,
     "quantity_donated": 10,
     "notes": "Test donation"
   }
   ```

**Check Response:**
- Look for `fraudDetection` in response
- Should see `is_fraud`, `fraud_score`, `fraud_percentage`

### 5. Test Through Frontend (10 minutes)

#### Start Frontend:
```bash
cd MediReach/client
npm start
```

#### Test Flow:

1. **As Individual User (Donor):**
   - Login
   - Go to "Donate Medicine"
   - Select a medicine
   - Click "Donate"
   - Fill donation form
   - Submit
   - **Expected:** Alert shows fraud warning if detected

2. **As NGO User:**
   - Login
   - Go to "Donation Requests"
   - **Expected:** See fraud warning banners on flagged donations
   - Check Notifications
   - **Expected:** Notifications show fraud warnings

## 🔍 What to Look For

### ✅ Success Indicators:

1. **Backend Console:**
   - No Python errors
   - Fraud detection results logged

2. **API Response:**
   ```json
   {
     "success": true,
     "data": {
       "donationId": 123,
       "fraudDetection": {
         "is_fraud": false,
         "fraud_score": 0.12,
         "fraud_percentage": 12
       }
     }
   }
   ```

3. **Frontend:**
   - Fraud alert appears (if fraud detected)
   - Fraud banners visible on donation cards (NGO)
   - Notifications include fraud warnings

### ❌ Common Issues:

| Issue | Solution |
|-------|----------|
| `python: command not found` | Use `python3` instead |
| `ModuleNotFoundError: pandas` | `pip install pandas scikit-learn numpy` |
| `Model file not found` | Check model path in `fraudDetectionService.js` |
| No fraud detection in response | Check backend console for errors |

## 📋 Quick Checklist

- [ ] Python 3.x installed
- [ ] Dependencies installed (`pandas`, `scikit-learn`, `numpy`)
- [ ] Model file exists at correct path
- [ ] Backend server running
- [ ] Can create donations successfully
- [ ] Fraud detection appears in API response
- [ ] Frontend shows fraud warnings

## 🎯 Test Scenarios

### Scenario 1: Normal Donation
- Low quantity (1-10)
- Has drive_id
- **Expected:** Low fraud score

### Scenario 2: Suspicious Donation  
- Very high quantity (1000+)
- No drive_id
- **Expected:** Higher fraud score

### Scenario 3: Multiple Donations
- Same donor, multiple donations
- **Expected:** Pattern detection

## 📞 Need Help?

1. Check `FRAUD_DETECTION_SETUP.md` for detailed setup
2. Check backend console logs
3. Verify Python script works independently first
4. Test with simple API calls before frontend

---

**Time Estimate:** 
- Quick verification: 2 minutes
- Full testing: 15 minutes
- Complete end-to-end: 30 minutes

