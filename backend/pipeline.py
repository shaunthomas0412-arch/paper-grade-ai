"""
Data Preprocessing & Cleaning Pipeline for Industrial Sensor Data.
Handles missing values, outlier detection/treatment, duplicate timestamps, and feature scaling.
"""

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

FEATURE_COLUMNS = [
    'pulp_flow', 'machine_speed', 'steam_pressure', 'moisture_content',
    'headbox_pressure', 'wire_speed', 'refining_energy', 'retention_aid',
    'sizing_agent', 'ambient_temp'
]

PHYSICAL_LIMITS = {
    'pulp_flow': (500.0, 2000.0),
    'machine_speed': (500.0, 1500.0),
    'steam_pressure': (1.0, 10.0),
    'moisture_content': (1.0, 15.0),
    'headbox_pressure': (0.5, 5.0),
    'wire_speed': (500.0, 1500.0),
    'refining_energy': (10.0, 100.0),
    'retention_aid': (0.1, 10.0),
    'sizing_agent': (0.1, 10.0),
    'ambient_temp': (-10.0, 50.0),
    'basis_weight': (50.0, 120.0)
}

def clean_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Cleans raw industrial sensor dataset.
    """
    df = df.copy()
    
    # Ensure timestamp conversion
    if 'timestamp' in df.columns:
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df = df.sort_values('timestamp').drop_duplicates(subset=['timestamp'])

    # Fill missing values using forward fill and backfill for continuous time-series
    df = df.ffill().bfill()

    # Outlier clipping based on physical limits & Z-score thresholding
    for col in FEATURE_COLUMNS + (['basis_weight'] if 'basis_weight' in df.columns else []):
        if col in df.columns:
            # Physical boundary clipping
            min_val, max_val = PHYSICAL_LIMITS.get(col, (df[col].min(), df[col].max()))
            df[col] = df[col].clip(lower=min_val, upper=max_val)
            
            # Statistical outlier smoothing (Z-score > 3.5)
            mean_val = df[col].mean()
            std_val = df[col].std()
            if std_val > 1e-6:
                z_scores = np.abs((df[col] - mean_val) / std_val)
                outliers = z_scores > 3.5
                if outliers.any():
                    # Replace extreme spikes with rolling median
                    rolling_med = df[col].rolling(window=10, min_periods=1, center=True).median()
                    df.loc[outliers, col] = rolling_med.loc[outliers]

    return df

def fit_transform_scaler(df: pd.DataFrame, feature_cols=FEATURE_COLUMNS):
    """
    Fits a StandardScaler on input features and returns scaled dataframe and fitted scaler.
    """
    scaler = StandardScaler()
    scaled_matrix = scaler.fit_transform(df[feature_cols])
    scaled_df = df.copy()
    scaled_df[feature_cols] = scaled_matrix
    return scaled_df, scaler

def transform_scaler(df: pd.DataFrame, scaler: StandardScaler, feature_cols=FEATURE_COLUMNS):
    """
    Transforms dataframe using a previously fitted scaler.
    """
    scaled_df = df.copy()
    scaled_matrix = scaler.transform(df[feature_cols])
    scaled_df[feature_cols] = scaled_matrix
    return scaled_df
