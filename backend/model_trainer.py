"""
Model Training and Evaluation Pipeline.
Trains Random Forest, HistGradientBoosting, and GradientBoosting models for multi-horizon Basis Weight prediction (+30s, +60s, +120s).
Evaluates RMSE, MAE, R2 metrics, computes SHAP explainers, and saves model.pkl.
"""

import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, HistGradientBoostingRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
import shap

from backend.data_generator import generate_paper_machine_data
from backend.pipeline import clean_data, fit_transform_scaler, FEATURE_COLUMNS
from backend.feature_engineering import create_temporal_features, get_feature_column_names

def train_and_evaluate_models(data_path=None, model_output_path=None):
    if data_path is None:
        data_path = os.path.join(os.path.dirname(__file__), '../data/paper_machine_sensors.csv')
    if model_output_path is None:
        model_output_path = os.path.join(os.path.dirname(__file__), '../models/model.pkl')

    if not os.path.exists(data_path):
        print(f"Dataset not found at {data_path}. Generating synthetic data...")
        df_raw = generate_paper_machine_data()
        os.makedirs(os.path.dirname(data_path), exist_ok=True)
        df_raw.to_csv(data_path, index=False)
    else:
        df_raw = pd.read_csv(data_path)

    # 1. Pipeline Clean Data
    df_clean = clean_data(df_raw)

    # 2. Feature Engineering
    df_featured = create_temporal_features(df_clean)
    feature_cols = get_feature_column_names(df_featured)

    # 3. Train / Test Split (80% train, 20% test chronologically)
    train_size = int(len(df_featured) * 0.8)
    train_df = df_featured.iloc[:train_size]
    test_df = df_featured.iloc[train_size:]

    # Scale features
    train_df_scaled, scaler = fit_transform_scaler(train_df, feature_cols=feature_cols)
    test_df_scaled = test_df.copy()
    test_df_scaled[feature_cols] = scaler.transform(test_df[feature_cols])

    X_train = train_df_scaled[feature_cols].fillna(0.0)
    X_test = test_df_scaled[feature_cols].fillna(0.0)

    horizons = {
        '30s': 'target_bw_30s',
        '60s': 'target_bw_60s',
        '120s': 'target_bw_120s'
    }

    best_models = {}
    metrics_summary = {}

    for h_name, target_col in horizons.items():
        print(f"\n================ Training Models for Horizon: {h_name} ================")
        y_train = train_df[target_col]
        y_test = test_df[target_col]

        candidates = {
            'Random Forest': RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42, n_jobs=-1),
            'HistGradientBoosting': HistGradientBoostingRegressor(max_iter=120, max_depth=6, learning_rate=0.08, random_state=42),
            'GradientBoosting': GradientBoostingRegressor(n_estimators=100, max_depth=5, learning_rate=0.08, random_state=42)
        }

        h_best_model = None
        h_best_score = float('inf')
        h_metrics = {}

        for name, model in candidates.items():
            model.fit(X_train, y_train)
            preds = model.predict(X_test)

            rmse = np.sqrt(mean_squared_error(y_test, preds))
            mae = mean_absolute_error(y_test, preds)
            r2 = r2_score(y_test, preds)

            h_metrics[name] = {'RMSE': round(rmse, 4), 'MAE': round(mae, 4), 'R2': round(r2, 4)}
            print(f"[{h_name}] Model {name:20s} | RMSE: {rmse:.4f} | MAE: {mae:.4f} | R2: {r2:.4f}")

            if rmse < h_best_score:
                h_best_score = rmse
                h_best_model = model

        best_models[h_name] = h_best_model
        metrics_summary[h_name] = h_metrics

    # 4. Build SHAP Explainer for primary horizon (+30s)
    print("\nCalculating SHAP Explainer for +30s horizon model...")
    try:
        explainer = shap.TreeExplainer(best_models['30s'])
    except Exception:
        explainer = shap.Explainer(best_models['30s'], X_train.iloc[:100])

    # Package model payload
    os.makedirs(os.path.dirname(model_output_path), exist_ok=True)
    payload = {
        'models': best_models,
        'scaler': scaler,
        'feature_cols': feature_cols,
        'base_sensor_cols': FEATURE_COLUMNS,
        'metrics': metrics_summary,
        'explainer': explainer
    }

    joblib.dump(payload, model_output_path)
    print(f"\nBest models successfully saved to {model_output_path}")
    return payload

if __name__ == '__main__':
    train_and_evaluate_models()
