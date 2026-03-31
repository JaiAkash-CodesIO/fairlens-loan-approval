import pandas as pd
import pickle
import numpy as np
from sklearn.preprocessing import StandardScaler

# Load processed data
df = pd.read_csv('data/loan_processed.csv')

# Load model and scaler
with open('models/loan_model.pkl', 'rb') as f:
    model = pickle.load(f)
with open('models/scaler.pkl', 'rb') as f:
    scaler = pickle.load(f)

# Get features
X = df.drop('loan_approved', axis=1)
y = df['loan_approved']

# Scale and predict
X_scaled = scaler.transform(X)

# Get prediction probabilities (out = probability of loan approved)
proba = model.predict_proba(X_scaled)
df['out'] = proba[:, 1]  # probability of class 1 (approved)

# 'class' = actual ground truth label
df['class'] = y.values

# Drop the original loan_approved column
df.drop(columns=['loan_approved'], inplace=True)

# Save to src/data
df.to_csv('src/data/loan_processed.csv', index=False)

# Also overwrite the adult.csv copy
df.to_csv('src/data/adult.csv', index=False)

print("Done! Columns:", list(df.columns))
print("Sample out values:", df['out'].head(3).values)
print("Sample class values:", df['class'].head(3).values)
print("Total rows:", len(df))