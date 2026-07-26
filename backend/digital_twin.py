"""
Digital Twin Simulator Module.
Allows operators to run What-If scenarios by virtually adjusting sensor setpoints
and calculating real-time predicted Basis Weight response curves before executing changes on the physical machine.
"""

import pandas as pd
from backend.predictor import PaperMachinePredictor

class DigitalTwinSimulator:
    def __init__(self, predictor: PaperMachinePredictor):
        self.predictor = predictor

    def simulate_what_if(self, df_recent: pd.DataFrame, setpoint_overrides: dict):
        """
        Takes recent sensor history and overrides specified parameters (e.g. {'steam_pressure': 4.3, 'machine_speed': 960})
        to compute virtual predictions.
        """
        df_sim = df_recent.copy()
        
        # Apply overrides to the latest timestep(s)
        latest_idx = df_sim.index[-1]
        for param, new_val in setpoint_overrides.items():
            if param in df_sim.columns:
                df_sim.loc[latest_idx, param] = float(new_val)

        # Baseline prediction without overrides
        baseline_res = self.predictor.predict_from_dataframe(df_recent)
        
        # Virtual prediction with overrides
        sim_res = self.predictor.predict_from_dataframe(df_sim)

        delta_30s = sim_res['predictions']['30s'] - baseline_res['predictions']['30s']
        delta_60s = sim_res['predictions']['60s'] - baseline_res['predictions']['60s']

        return {
            'baseline_predictions': baseline_res['predictions'],
            'simulated_predictions': sim_res['predictions'],
            'impact_delta': {
                '30s': round(delta_30s, 2),
                '60s': round(delta_60s, 2)
            },
            'overrides_applied': setpoint_overrides,
            'is_in_spec': 78.5 <= sim_res['predictions']['30s'] <= 81.5
        }
