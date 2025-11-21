#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Fraud Detection Service for MediReach Donations
This script is called from Node.js to predict fraud in donation requests
"""

import pandas as pd
import pickle
import json
import sys
import os

def predict_fraud(input_data, model_path):
    """Predict fraud for a donation request"""
    try:
        # Load the model
        if not os.path.exists(model_path):
            return {"error": f"Model file not found at {model_path}"}
        
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
        
        # Create DataFrame with same structure as training
        data = {
            'donor_id': [input_data['donor_id']],
            'ngo_id': [input_data['ngo_id']],
            'medicine_id': [input_data['medicine_id']],
            'drive_id': [input_data['drive_id']],
            'quantity_donated': [input_data['quantity_donated']],
            'status': [input_data['status']]
        }
        
        df = pd.DataFrame(data)
        
        # Fill missing values in drive_id
        df['drive_id'] = df['drive_id'].fillna(-1)
        
        # One-hot encode the 'status' column (same as training)
        df_encoded = pd.get_dummies(df, columns=['status'])
        
        # Ensure all status columns exist (add missing ones with 0)
        expected_status_cols = ['status_pending', 'status_approved', 'status_rejected', 'status_completed']
        for col in expected_status_cols:
            if col not in df_encoded.columns:
                df_encoded[col] = 0
        
        # Reorder columns to match training (based on model feature names)
        try:
            # Get feature names from the model if available
            if hasattr(model, 'feature_names_in_'):
                feature_names = model.feature_names_in_
                # Ensure all feature columns exist
                for feat in feature_names:
                    if feat not in df_encoded.columns:
                        df_encoded[feat] = 0
                # Reorder to match training order
                df_encoded = df_encoded[feature_names]
        except Exception:
            pass
        
        # Make prediction
        prediction = model.predict(df_encoded)[0]
        
        # Get prediction probability if available
        if hasattr(model, 'predict_proba'):
            proba = model.predict_proba(df_encoded)[0]
            fraud_score = float(proba[1]) if len(proba) > 1 else float(prediction)
        else:
            fraud_score = float(prediction)
        
        result = {
            "is_fraud": bool(prediction),
            "fraud_score": round(fraud_score, 4)
        }
        return result
        
    except Exception as e:
        import traceback
        return {"error": f"{str(e)}\n{traceback.format_exc()}"}

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Usage: python fraudDetectionService.py <input_json> <model_path>"}))
        sys.exit(1)
    
    input_json = sys.argv[1]
    model_path = sys.argv[2]
    
    try:
        input_data = json.loads(input_json)
        result = predict_fraud(input_data, model_path)
        print(json.dumps(result))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

