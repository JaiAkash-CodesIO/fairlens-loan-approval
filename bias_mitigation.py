import pandas as pd
import pickle
import numpy as np
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
from sklearn.preprocessing import StandardScaler

# Load data
df = pd.read_csv('data/loan_processed.csv')
X = df.drop('loan_approved', axis=1)
y = df['loan_approved']

# --- MITIGATION: Reweighing ---
# Give higher weight to underrepresented group (female + approved)
# so the model learns to treat them fairly

weights = np.ones(len(df))

female_approved   = (df['sex'] == 0) & (df['loan_approved'] == 1)
female_declined   = (df['sex'] == 0) & (df['loan_approved'] == 0)
male_approved     = (df['sex'] == 1) & (df['loan_approved'] == 1)
male_declined     = (df['sex'] == 1) & (df['loan_approved'] == 0)

# Upweight female approved (they were unfairly predicted as declined)
weights[female_approved] = 2.0
# Slightly downweight male approved to balance
weights[male_approved]   = 0.8

# Scale features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test, y_train, y_test, w_train, _ = train_test_split(
    X_scaled, y, weights, test_size=0.2, random_state=42
)

# Retrain with sample weights
model_fair = MLPClassifier(
    hidden_layer_sizes=(64, 32),
    activation='relu',
    max_iter=300,
    random_state=42
)
model_fair.fit(X_train, y_train, sample_weight=w_train)

# Evaluate
y_pred = model_fair.predict(X_scaled)
df['predicted_fair'] = y_pred

print("Accuracy after mitigation:", round(accuracy_score(y, y_pred), 4))
print("\nApproval rates after mitigation:")
for sex_val, label in [(0, 'Female'), (1, 'Male')]:
    rate = df[df['sex']==sex_val]['predicted_fair'].mean()
    print(f"  {label}: {rate:.3f}")

# Save fair model
with open('models/loan_model_fair.pkl', 'wb') as f:
    pickle.dump(model_fair, f)

print("\nFair model saved to models/loan_model_fair.pkl")