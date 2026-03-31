import pandas as pd
import pickle
import numpy as np
from sklearn.preprocessing import StandardScaler

# Load data and model
df = pd.read_csv('data/loan_processed.csv')

with open('models/loan_model.pkl', 'rb') as f:
    model = pickle.load(f)
with open('models/scaler.pkl', 'rb') as f:
    scaler = pickle.load(f)

X = df.drop('loan_approved', axis=1)
y_true = df['loan_approved']

X_scaled = scaler.transform(X)
y_pred = model.predict(X_scaled)

df['predicted'] = y_pred

# --- BIAS CHECK 1: Demographic Parity by Sex ---
print("=" * 50)
print("BIAS CHECK: Sex (0=Female, 1=Male)")
print("=" * 50)

for sex_val, label in [(0, 'Female'), (1, 'Male')]:
    group = df[df['sex'] == sex_val]
    approval_rate = group['predicted'].mean()
    print(f"{label}: Approval rate = {approval_rate:.3f} ({len(group)} applicants)")

female_rate = df[df['sex']==0]['predicted'].mean()
male_rate   = df[df['sex']==1]['predicted'].mean()
diff = male_rate - female_rate
print(f"\nDemographic Parity Difference: {diff:.3f}")
print("(Positive = Males approved more. >0.1 means BIASED)")

# --- BIAS CHECK 2: By Race ---
print("\n" + "=" * 50)
print("BIAS CHECK: Race groups")
print("=" * 50)

race_rates = df.groupby('race')['predicted'].mean()
print(race_rates.round(3))

# --- BIAS CHECK 3: False Positive and False Negative rates by Sex ---
print("\n" + "=" * 50)
print("FALSE POSITIVE / FALSE NEGATIVE by Sex")
print("=" * 50)

for sex_val, label in [(0, 'Female'), (1, 'Male')]:
    group = df[df['sex'] == sex_val]
    actual   = group['loan_approved']
    predicted = group['predicted']
    
    fp = ((predicted == 1) & (actual == 0)).sum()
    fn = ((predicted == 0) & (actual == 1)).sum()
    total_neg = (actual == 0).sum()
    total_pos = (actual == 1).sum()
    
    fpr = fp / total_neg if total_neg > 0 else 0
    fnr = fn / total_pos if total_pos > 0 else 0
    
    print(f"{label}: FPR={fpr:.3f}  FNR={fnr:.3f}")

print("\nBias detection complete. Check above numbers.")
print("If FNR is much higher for Females, the model is unfair.")