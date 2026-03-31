import pandas as pd
from sklearn.preprocessing import LabelEncoder
import os

# Column names for the Adult dataset
columns = [
    'age', 'workclass', 'fnlwgt', 'education', 'education_num',
    'marital_status', 'occupation', 'relationship', 'race', 'sex',
    'capital_gain', 'capital_loss', 'hours_per_week', 'native_country', 'income'
]

# Load train and test data
train = pd.read_csv('data/adult.data', names=columns, 
                     skipinitialspace=True, na_values='?')
test  = pd.read_csv('data/adult.test', names=columns, 
                     skipinitialspace=True, na_values='?', skiprows=1)

# Combine into one dataset
df = pd.concat([train, test], ignore_index=True)

# Drop rows with missing values
df.dropna(inplace=True)

# Clean income column (test file has a dot at the end like "<=50K.")
df['income'] = df['income'].str.replace('.', '', regex=False).str.strip()

# Create loan_approved column (loan context)
# Logic: income >50K = loan approved (1), <=50K = declined (0)
df['loan_approved'] = (df['income'] == '>50K').astype(int)

# Drop original income and fnlwgt (not useful for prediction)
df.drop(columns=['income', 'fnlwgt'], inplace=True)

# Encode all categorical columns
le = LabelEncoder()
categorical_cols = [
    'workclass', 'education', 'marital_status',
    'occupation', 'relationship', 'race',
    'sex', 'native_country'
]

for col in categorical_cols:
    df[col] = le.fit_transform(df[col])

# sex encoding note:
# After LabelEncoder: Female=0, Male=1

# Save processed file
os.makedirs('data', exist_ok=True)
df.to_csv('data/loan_processed.csv', index=False)

print("Done! Rows saved:", len(df))
print("Loan approved rate:", df['loan_approved'].mean().round(3))
print("Columns:", list(df.columns))