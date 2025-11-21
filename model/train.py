import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import pickle

def train_fraud_detection_model(csv_file_path):
    # Load dataset
    data = pd.read_csv(csv_file_path)
    
    # Prepare features and target
    X = data.drop(columns=['id', 'donation_date', 'notes', 'is_fraud'])
    
    # Fill missing values in drive_id with a placeholder -1
    X['drive_id'] = X['drive_id'].fillna(-1)
    
    # One-hot encode the 'status' column
    X = pd.get_dummies(X, columns=['status'])
    
    y = data['is_fraud']
    
    # Split data into train and test sets
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, stratify=y, test_size=0.2, random_state=42
    )
    
    # Initialize and train RandomForestClassifier
    model = RandomForestClassifier(
        n_estimators=100, class_weight='balanced', random_state=42
    )
    model.fit(X_train, y_train)
    
    # Predict and evaluate
    y_pred = model.predict(X_test)
    print("Model performance:\n", classification_report(y_test, y_pred))
    
    # Save the trained model
    model_file = 'donation_fraud_model_mediReach.pkl'
    with open(model_file, 'wb') as f:
        pickle.dump(model, f)
    print(f"Model saved as {model_file}")

if __name__ == "__main__":
    # Use your CSV file path here
    csv_path = 'donation_data_for_mediReach.csv'
    train_fraud_detection_model(csv_path)
