"""
Recommendation Engine for Paper Machine Process Control.
Uses inverse optimization to find minimal controllable sensor adjustments
that keep predicted Basis Weight within target tolerance specifications.
"""

import numpy as np
import pandas as pd
from backend.predictor import PaperMachinePredictor, TARGET_NOMINAL, TOLERANCE_BAND

CONTROLLABLE_VARS = {
    'steam_pressure': {'step': 0.05, 'bounds': (-0.6, 0.6), 'unit': 'bar', 'cost_weight': 1.2},
    'machine_speed': {'step': 5.0, 'bounds': (-40.0, 40.0), 'unit': 'm/min', 'cost_weight': 0.8},
    'pulp_flow': {'step': 5.0, 'bounds': (-50.0, 50.0), 'unit': 'L/min', 'cost_weight': 1.0},
    'retention_aid': {'step': 0.02, 'bounds': (-0.3, 0.3), 'unit': 'L/min', 'cost_weight': 2.0}
}

class ControlRecommender:
    def __init__(self, predictor: PaperMachinePredictor):
        self.predictor = predictor

    def generate_recommendations(self, df_recent: pd.DataFrame, target_bw=TARGET_NOMINAL):
        """
        Generates actionable control adjustments if predictions violate tolerances.
        """
        pred_res = self.predictor.predict_from_dataframe(df_recent)
        pred_30 = pred_res['predictions']['30s']
        lower_bound, upper_bound = TOLERANCE_BAND

        # If already inside safe operating window [79.2, 80.8], no drastic adjustment needed
        if 79.2 <= pred_30 <= 80.8:
            return {
                'action_required': False,
                'message': 'Process operating smoothly within nominal grade limits. Maintain current settings.',
                'recommendations': [],
                'simulated_bw': pred_30
            }

        # Otherwise perform inverse optimization
        latest_row = df_recent.iloc[[-1]].copy()
        best_delta = {}
        min_cost = float('inf')
        best_predicted_bw = pred_30

        # Create candidate grid around key parameters
        steam_deltas = np.linspace(-0.5, 0.5, 11)
        speed_deltas = np.linspace(-35.0, 35.0, 11)
        flow_deltas = np.linspace(-45.0, 45.0, 11)

        # Multi-variable search
        for d_steam in steam_deltas:
            for d_speed in speed_deltas:
                for d_flow in flow_deltas:
                    test_row = latest_row.copy()
                    test_row['steam_pressure'] = test_row['steam_pressure'] + d_steam
                    test_row['machine_speed'] = test_row['machine_speed'] + d_speed
                    test_row['pulp_flow'] = test_row['pulp_flow'] + d_flow

                    # Append to recent history for temporal feature evaluation
                    test_history = pd.concat([df_recent.iloc[:-1], test_row], ignore_index=True)
                    sim_res = self.predictor.predict_from_dataframe(test_history)
                    sim_bw = sim_res['predictions']['30s']

                    # Cost function: distance to target 80.0 + action magnitude penalty
                    if 79.5 <= sim_bw <= 80.5:
                        action_penalty = (
                            CONTROLLABLE_VARS['steam_pressure']['cost_weight'] * (d_steam ** 2) +
                            CONTROLLABLE_VARS['machine_speed']['cost_weight'] * ((d_speed / 10.0) ** 2) +
                            CONTROLLABLE_VARS['pulp_flow']['cost_weight'] * ((d_flow / 10.0) ** 2)
                        )
                        target_penalty = 15.0 * ((sim_bw - target_bw) ** 2)
                        total_cost = action_penalty + target_penalty

                        if total_cost < min_cost:
                            min_cost = total_cost
                            best_delta = {
                                'steam_pressure': d_steam,
                                'machine_speed': d_speed,
                                'pulp_flow': d_flow
                            }
                            best_predicted_bw = sim_bw

        # Format recommendations
        recommendations = []
        if best_delta:
            for param, delta in best_delta.items():
                if abs(delta) > 1e-3:
                    direction = "Increase" if delta > 0 else "Reduce"
                    unit = CONTROLLABLE_VARS[param]['unit']
                    val_str = f"{abs(delta):.2f}" if isinstance(delta, float) else f"{abs(delta)}"
                    percent = (delta / (latest_row[param].values[0] + 1e-5)) * 100.0
                    recommendations.append({
                        'parameter': param,
                        'display_name': param.replace('_', ' ').title(),
                        'action': direction,
                        'delta': round(delta, 2),
                        'percent_change': round(percent, 1),
                        'unit': unit,
                        'advice_text': f"{direction} {param.replace('_', ' ')} by {val_str} {unit} ({percent:+.1f}%)"
                    })

        return {
            'action_required': True,
            'message': f"Recommended adjustments will pull Basis Weight from {pred_30:.2f} g/m² back to ~{best_predicted_bw:.2f} g/m².",
            'recommendations': recommendations,
            'simulated_bw': round(best_predicted_bw, 2),
            'baseline_bw': round(pred_30, 2)
        }
