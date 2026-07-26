"""
SHAP Explainability Engine and Root Cause Analysis.
Calculates feature attributions, waterfall breakdown, and historical root cause timeline.
"""

import os
import tempfile
import matplotlib
matplotlib.use('Agg')

import numpy as np
import pandas as pd
from backend.predictor import PaperMachinePredictor

FEATURE_DISPLAY_NAMES = {
    'pulp_flow': 'Pulp Flow Rate',
    'machine_speed': 'Machine Speed',
    'steam_pressure': 'Steam Pressure',
    'moisture_content': 'Sheet Moisture Content',
    'headbox_pressure': 'Headbox Pressure',
    'wire_speed': 'Wire Speed',
    'refining_energy': 'Refining Energy',
    'retention_aid': 'Retention Aid Dosing',
    'sizing_agent': 'Sizing Agent Dosing',
    'ambient_temp': 'Ambient Temperature',
    'pulp_flow_lag_3': 'Pulp Flow (15s Lag)',
    'machine_speed_lag_2': 'Machine Speed (10s Lag)',
    'steam_pressure_lag_4': 'Steam Pressure (20s Lag)',
    'pulp_flow_roll_mean_5': 'Pulp Flow (25s Moving Avg)',
    'steam_pressure_diff_1': 'Steam Pressure Rate of Change'
}

class ExplainabilityEngine:
    def __init__(self, predictor: PaperMachinePredictor):
        self.predictor = predictor
        self.explainer = predictor.explainer
        self.feature_cols = predictor.feature_cols

    def explain_instance(self, df_recent: pd.DataFrame):
        """
        Computes SHAP values for the latest row in df_recent and returns formatted feature attributions.
        """
        pred_res = self.predictor.predict_from_dataframe(df_recent)
        latest_scaled = pred_res['latest_features']

        # Calculate SHAP values
        shap_values = self.explainer.shap_values(latest_scaled)[0]
        
        # Handle base value if present
        expected_val = float(getattr(self.explainer, 'expected_value', 80.0))
        if isinstance(expected_val, np.ndarray):
            expected_val = float(expected_val[0])

        attributions = []
        for feat_name, val in zip(self.feature_cols, shap_values):
            display = FEATURE_DISPLAY_NAMES.get(feat_name, feat_name.replace('_', ' ').title())
            attributions.append({
                'feature': feat_name,
                'display_name': display,
                'shap_value': round(float(val), 4),
                'impact': 'INCREASES_BW' if val > 0 else 'DECREASES_BW',
                'magnitude': abs(round(float(val), 4))
            })

        # Sort by magnitude descending
        attributions.sort(key=lambda x: x['magnitude'], reverse=True)
        top_features = attributions[:8]

        return {
            'base_value': round(expected_val, 2),
            'predicted_value': pred_res['predictions']['30s'],
            'top_attributions': top_features,
            'all_attributions': attributions
        }

    def get_root_cause_timeline(self, df_history: pd.DataFrame, window_size=10):
        """
        Calculates SHAP feature contributions over a historical window to plot a Root Cause Timeline.
        """
        recent_slice = df_history.tail(window_size)
        timeline = []

        for idx in range(len(recent_slice)):
            sub_df = recent_slice.iloc[:idx+1]
            if len(sub_df) < 5:
                continue
            exp = self.explain_instance(sub_df)
            timestamp_str = str(sub_df.iloc[-1].get('timestamp', f'T-{len(recent_slice)-idx}'))
            
            top_3 = exp['top_attributions'][:3]
            entry = {
                'timestamp': timestamp_str,
                'predicted_bw': exp['predicted_value']
            }
            for feat in top_3:
                entry[feat['display_name']] = feat['shap_value']
            timeline.append(entry)

        return timeline
