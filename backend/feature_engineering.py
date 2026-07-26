"""
Temporal Feature Engineering for Industrial Process Time-Series Data.
Generates lag features, rolling statistics (mean, std, min, max), rate of change (slopes), and temporal differences.
"""

import pandas as pd
import numpy as np

KEY_SENSORS = ['pulp_flow', 'machine_speed', 'steam_pressure', 'moisture_content', 'headbox_pressure', 'retention_aid']

def create_temporal_features(df: pd.DataFrame, key_sensors=KEY_SENSORS) -> pd.DataFrame:
    """
    Creates temporal, lag, rolling, and slope features for paper machine sensors.
    """
    df = df.copy()
    
    for col in key_sensors:
        if col not in df.columns:
            continue
        
        # 1. Lag features (-5s, -15s, -30s, -60s => step 1, 3, 6, 12)
        for lag in [1, 3, 6, 12]:
            df[f'{col}_lag_{lag}'] = df[col].shift(lag).bfill().fillna(df[col])
        
        # 2. Rolling Window Statistics (window=5 -> 25s, window=12 -> 60s, window=60 -> 5 mins)
        for win in [5, 12]:
            df[f'{col}_roll_mean_{win}'] = df[col].rolling(window=win, min_periods=1).mean()
            df[f'{col}_roll_std_{win}'] = df[col].rolling(window=win, min_periods=1).std().fillna(0.0)
            df[f'{col}_roll_min_{win}'] = df[col].rolling(window=win, min_periods=1).min()
            df[f'{col}_roll_max_{win}'] = df[col].rolling(window=win, min_periods=1).max()
        
        # 3. Differences and Rate of Change (Slopes)
        df[f'{col}_diff_1'] = df[col] - df[f'{col}_lag_1']
        df[f'{col}_diff_3'] = df[col] - df[f'{col}_lag_3']
        df[f'{col}_slope_5'] = (df[col] - df[f'{col}_roll_mean_5']) / 5.0

    # Interaction & Ratio Features (Industrial Domain Knowledge)
    if 'machine_speed' in df.columns and 'wire_speed' in df.columns:
        df['jet_to_wire_ratio'] = df['machine_speed'] / (df['wire_speed'] + 1e-5)
        
    if 'pulp_flow' in df.columns and 'machine_speed' in df.columns:
        df['fiber_mass_flux'] = df['pulp_flow'] / (df['machine_speed'] + 1e-5)

    return df.bfill().ffill().fillna(0.0)

def get_feature_column_names(df: pd.DataFrame) -> list:
    """
    Returns list of all feature names excluding timestamps and targets.
    """
    exclude = ['timestamp', 'basis_weight', 'target_bw_30s', 'target_bw_60s', 'target_bw_120s']
    return [col for col in df.columns if col not in exclude]
