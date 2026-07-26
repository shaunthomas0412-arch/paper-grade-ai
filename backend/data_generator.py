"""
Synthetic Paper Machine Sensor Data Generator
Simulates realistic high-frequency industrial paper mill sensors, physics-based relationships,
temporal lags, grade changes, and operational anomalies.
"""

import os
import numpy as np
import pandas as pd

def generate_paper_machine_data(num_samples=8640, freq='5s', random_seed=42):
    """
    Generates time-series data for a Fourdrinier paper machine.
    Sampling rate: 5 seconds over ~12 hours = 8640 samples.
    """
    np.random.seed(random_seed)
    timestamps = pd.date_range(start='2026-07-26 00:00:00', periods=num_samples, freq=freq)

    # Base process variables (nominal states with smooth random walk noise)
    def random_walk(nominal, scale, length):
        steps = np.random.normal(loc=0.0, scale=scale, size=length)
        walk = np.cumsum(steps)
        # Apply smoothing / mean reversion
        smooth_walk = pd.Series(walk).rolling(window=20, min_periods=1).mean().values
        return nominal + smooth_walk - np.mean(smooth_walk)

    pulp_flow = random_walk(1200.0, scale=0.8, length=num_samples) # L/min
    machine_speed = random_walk(950.0, scale=0.5, length=num_samples) # m/min
    steam_pressure = random_walk(4.2, scale=0.02, length=num_samples) # bar
    moisture_content = random_walk(6.5, scale=0.05, length=num_samples) # %
    headbox_pressure = random_walk(2.4, scale=0.01, length=num_samples) # bar
    wire_speed = machine_speed * 0.998 + np.random.normal(0, 0.2, num_samples) # m/min
    refining_energy = random_walk(45.0, scale=0.1, length=num_samples) # kWh/ton
    retention_aid = random_walk(1.8, scale=0.01, length=num_samples) # L/min
    sizing_agent = random_walk(2.5, scale=0.015, length=num_samples) # L/min
    ambient_temp = 20.0 + 3.0 * np.sin(np.linspace(0, 2 * np.pi, num_samples)) + np.random.normal(0, 0.1, num_samples)

    # Inject periodic operational events / grade shifts / disturbances
    # Event 1: Steam pressure drop at t = 2000..2300
    steam_pressure[2000:2300] -= 0.35
    # Event 2: Pulp flow surge at t = 4500..4800
    pulp_flow[4500:4800] += 35.0
    # Event 3: Machine speed acceleration at t = 6800..7100
    machine_speed[6800:7100] += 25.0

    df = pd.DataFrame({
        'timestamp': timestamps,
        'pulp_flow': pulp_flow,
        'machine_speed': machine_speed,
        'steam_pressure': steam_pressure,
        'moisture_content': moisture_content,
        'headbox_pressure': headbox_pressure,
        'wire_speed': wire_speed,
        'refining_energy': refining_energy,
        'retention_aid': retention_aid,
        'sizing_agent': sizing_agent,
        'ambient_temp': ambient_temp
    })

    # Physical Basis Weight calculation with temporal lags
    # Lag 3 (15s) for pulp flow, Lag 2 (10s) for machine speed, Lag 4 (20s) for steam pressure
    pulp_flow_lag3 = df['pulp_flow'].shift(3).bfill()
    machine_speed_lag2 = df['machine_speed'].shift(2).bfill()
    steam_pressure_lag4 = df['steam_pressure'].shift(4).bfill()
    retention_aid_lag1 = df['retention_aid'].shift(1).bfill()

    # Basis Weight Physics Equation
    basis_weight = (
        80.0 +
        0.085 * (pulp_flow_lag3 - 1200.0) -
        0.065 * (machine_speed_lag2 - 950.0) +
        1.35 * (steam_pressure_lag4 - 4.2) +
        0.75 * (retention_aid_lag1 - 1.8) +
        0.015 * (df['refining_energy'] - 45.0) +
        np.random.normal(0.0, 0.12, num_samples) # Measurement noise
    )

    df['basis_weight'] = basis_weight

    # Future targets for multi-horizon prediction (+6 steps = +30s, +12 steps = +60s, +24 steps = +120s)
    df['target_bw_30s'] = df['basis_weight'].shift(-6).ffill()
    df['target_bw_60s'] = df['basis_weight'].shift(-12).ffill()
    df['target_bw_120s'] = df['basis_weight'].shift(-24).ffill()

    return df

if __name__ == '__main__':
    output_dir = os.path.join(os.path.dirname(__file__), '../data')
    os.makedirs(output_dir, exist_ok=True)
    df = generate_paper_machine_data()
    output_path = os.path.join(output_dir, 'paper_machine_sensors.csv')
    df.to_csv(output_path, index=False)
    print(f"Dataset generated successfully at {output_path} with shape {df.shape}")
