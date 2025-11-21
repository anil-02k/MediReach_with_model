# Fraud Detection Model Integration - Setup Guide

This guide explains how the fraud detection model has been integrated into MediReach.

## Overview

The fraud detection model (`donation_fraud_model_mediReach.pkl`) has been integrated into the donation creation process. When a donation is created, the system automatically checks for potential fraud using the trained Random Forest model.

## Architecture

1. **Fraud Detection Service** (`server/src/services/fraudDetectionService.js`): 
   - Node.js service that calls a Python script to run predictions
   - Handles data formatting and error handling

2. **Python Prediction Script** (`server/src/services/fraudDetectionService.py`):
   - Loads the trained model
   - Formats input data to match training data structure
   - Returns fraud prediction and score

3. **Backend Integration** (`server/src/controllers/donationController.js`):
   - Runs fraud detection when creating donations
   - Includes fraud warnings in notifications
   - Returns fraud detection results in API responses

4. **Frontend Integration**:
   - Individual users see fraud warnings when creating donations
   - NGO users see fraud risk indicators on donation cards

## Prerequisites

### Python Requirements

Ensure Python 3.x is installed with the following packages:

```bash
pip install pandas scikit-learn numpy
```

### Model File Location

The model file should be located at:
```
model/donation_fraud_model_mediReach.pkl
```

Relative to the project root (same level as MediReach folder).

## Setup Instructions

1. **Verify Python Installation**
   ```bash
   python --version
   # Should be Python 3.x
   ```

2. **Install Python Dependencies**
   ```bash
   pip install pandas scikit-learn numpy
   ```

3. **Verify Model File Location**
   - Ensure `donation_fraud_model_mediReach.pkl` is in the `model/` folder
   - Path: `model/donation_fraud_model_mediReach.pkl`

4. **Test the Integration**
   - Start the backend server
   - Create a donation through the frontend
   - Check console logs for fraud detection results

## How It Works

### When Creating a Donation

1. User submits donation request
2. Backend validates the request
3. **Fraud Detection Service** is called with donation data:
   - `donor_id`: ID of the donor
   - `ngo_id`: ID of the NGO
   - `medicine_id`: ID of the medicine
   - `drive_id`: ID of the drive (or -1 if null)
   - `quantity_donated`: Quantity being donated
   - `status`: Donation status (default: 'pending')

4. Python script:
   - Loads the model
   - Formats data (one-hot encodes status, handles null drive_id)
   - Makes prediction
   - Returns `is_fraud` (boolean) and `fraud_score` (0-1)

5. If fraud is detected:
   - Notification includes fraud warning with percentage
   - Response includes fraud detection result
   - Frontend displays warning to user

### Features Detected

The model analyzes:
- Donor behavior patterns
- Donation patterns
- Quantity patterns
- Relationship patterns between donors and NGOs
- Drive associations

## API Response Format

### Create Donation Response

```json
{
  "success": true,
  "message": "Donation request created successfully. ⚠️ Fraud risk detected - please review carefully.",
  "data": {
    "donationId": 123,
    "fraudDetection": {
      "is_fraud": true,
      "fraud_score": 0.75,
      "fraud_percentage": 75
    }
  }
}
```

### Get Donations Response

Donations include fraud information if detected:
```json
{
  "success": true,
  "data": [
    {
      "id": 123,
      "medicine_name": "Medicine Name",
      "fraud_risk": true,
      "fraud_percentage": 75,
      // ... other donation fields
    }
  ]
}
```

## Frontend Display

### Individual Users
- Alert shown when creating donation if fraud detected
- Warning includes fraud percentage

### NGO Users
- Fraud warning banner on donation cards
- Visual indicator (orange warning badge)
- Fraud percentage displayed

## Troubleshooting

### Model File Not Found
- **Error**: `Model file not found at ...`
- **Solution**: Verify model file is at correct path relative to Python script

### Python Package Missing
- **Error**: `ModuleNotFoundError: No module named 'pandas'`
- **Solution**: Install required packages: `pip install pandas scikit-learn numpy`

### Permission Issues
- **Error**: Permission denied when executing Python script
- **Solution**: Ensure Python script has execute permissions (chmod +x on Unix)

### Feature Mismatch
- **Error**: Model prediction fails due to feature mismatch
- **Solution**: Ensure data formatting matches training data structure (status one-hot encoding, drive_id handling)

## Testing

To test fraud detection:

1. Create a donation with suspicious patterns:
   - Very high quantity
   - Unusual donor-NGO combination
   - Missing drive association

2. Check backend logs for fraud detection results

3. Verify frontend displays warnings correctly

## Notes

- Fraud detection runs automatically on donation creation
- If fraud detection fails, donation creation still proceeds (failsafe)
- Fraud scores are included in notifications for NGO review
- No database schema changes required - fraud info stored in notification messages

## Future Enhancements

- Store fraud scores in database (requires schema update)
- Real-time fraud detection on existing donations
- Fraud detection analytics dashboard
- Machine learning model retraining pipeline

