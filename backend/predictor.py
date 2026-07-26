"""
Predictor Module for Live Multi-Horizon Inferencing and Deviation Detection.
Evaluates Basis Weight forecasts at +30s, +60s, and +120s lead times.
"""

import os
import joblib
import pandas as pd
import numpy as np

from backend.pipeline import transform_scaler, clean_data, FEATURE_COLUMNS
from backend.feature_engineering import create_temporal_features

TARGET_NOMINAL = 80.0
TOLERANCE_BAND = (78.5, 81.5) # [Lower limit, Upper limit]

class PaperMachinePredictor:
    def __init__(self, model_path=None):
        if model_path is None:
            model_path = os.path.join(os.path.dirname(__file__), '../models/model.pkl')
        
        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model file not found at {model_path}. Run model_trainer.py first.")
            
        self.payload = joblib.load(model_path)
        self.models = self.payload['models']
        self.scaler = self.payload['scaler']
        self.feature_cols = self.payload['feature_cols']
        self.base_sensors = self.payload['base_sensor_cols']
        self.metrics = self.payload['metrics']
        self.explainer = self.payload.get('explainer')

    def predict_from_dataframe(self, df_recent: pd.DataFrame):
        """
        Takes recent sensor history (at least 15 rows for rolling/lags), cleans, engineers features,
        and returns multi-horizon predictions for the latest timestep.
        """
        df_clean = clean_data(df_recent)
        df_feat = create_temporal_features(df_clean)
        
        latest_row = df_feat.iloc[[-1]].copy()
        latest_scaled = latest_row.copy()
        latest_scaled[self.feature_cols] = self.scaler.transform(latest_row[self.feature_cols])
        
        X_latest = latest_scaled[self.feature_cols].fillna(0.0)

        preds = {}
        for h_name, model in self.models.items():
            preds[h_name] = float(model.predict(X_latest)[0])

        current_bw = float(latest_row['basis_weight'].values[0]) if 'basis_weight' in latest_row.columns else 80.0
        
        # Deviation Alert Logic
        pred_30 = preds['30s']
        pred_60 = preds['60s']
        pred_120 = preds['120s']

        lower_bound, upper_bound = TOLERANCE_BAND
        alert_status = "NORMAL"
        alert_message = "All predicted horizons within specification tolerances."
        severity = "LOW"

        if pred_30 > upper_bound or pred_60 > upper_bound or pred_120 > upper_bound:
            max_pred = max(pred_30, pred_60, pred_120)
            lead_time = "30s" if pred_30 > upper_bound else ("60s" if pred_60 > upper_bound else "120s")
            alert_status = "HIGH_DEVIATION_RISK"
            severity = "HIGH"
            alert_message = f"⚠️ HIGH Grade Deviation expected (+{max_pred - TARGET_NOMINAL:.2f} g/m²) within {lead_time}!"
        elif pred_30 < lower_bound or pred_60 < lower_bound or pred_120 < lower_bound:
            min_pred = min(pred_30, pred_60, pred_120)
            lead_time = "30s" if pred_30 < lower_bound else ("60s" if pred_60 < lower_bound else "120s")
            alert_status = "LOW_DEVIATION_RISK"
            severity = "HIGH"
            alert_message = f"⚠️ LOW Grade Deviation expected (-{TARGET_NOMINAL - min_pred:.2f} g/m²) within {lead_time}!"

        return {
            'current_basis_weight': round(current_bw, 2),
            'predictions': {
                '30s': round(pred_30, 2),
                '60s': round(pred_60, 2),
                '120s': round(pred_120, 2)
            },
            'target_nominal': TARGET_NOMINAL,
            'tolerance_band': list(TOLERANCE_BAND),
            'alert_status': alert_status,
            'severity': severity,
            'alert_message': alert_message,
            'latest_features': X_latest
        }
