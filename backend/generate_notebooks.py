"""
Notebook Generator script to produce eda.ipynb and model_training.ipynb using standard JSON formatting.
"""

import os
import json

def generate_eda_notebook():
    notebook_struct = {
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "# Exploratory Data Analysis (EDA) - Paper Grade Machine Sensors\n",
                    "This notebook performs statistical analysis, correlation heatmaps, ",
                    "Mutual Information ranking, Variance Inflation Factor (VIF) collinearity tests, ",
                    "and time-series analysis for paper machine basis weight optimization."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "import numpy as np\n",
                    "import pandas as pd\n",
                    "import matplotlib.pyplot as plt\n",
                    "import seaborn as sns\n",
                    "from sklearn.feature_selection import mutual_info_regression\n",
                    "from statsmodels.stats.outliers_influence import variance_inflation_factor\n",
                    "%matplotlib inline\n",
                    "sns.set_theme(style='darkgrid')"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": ["## 1. Load and Inspect Dataset"]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "df = pd.read_csv('../data/paper_machine_sensors.csv')\n",
                    "print('Dataset Shape:', df.shape)\n",
                    "df.head()"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": ["## 2. Statistical Summary & Missing Values"]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": ["df.describe().T"]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": ["## 3. Pearson Correlation Heatmap"]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "plt.figure(figsize=(10, 8))\n",
                    "corr = df.drop(columns=['timestamp']).corr()\n",
                    "sns.heatmap(corr, annot=True, fmt='.2f', cmap='coolwarm', vmin=-1, vmax=1)\n",
                    "plt.title('Industrial Sensor & Basis Weight Pearson Correlation Heatmap')\n",
                    "plt.show()"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": ["## 4. Mutual Information (MI) Ranking for Basis Weight"]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "X_cols = [c for c in df.columns if c not in ['timestamp', 'basis_weight', 'target_bw_30s', 'target_bw_60s', 'target_bw_120s']]\n",
                    "mi_scores = mutual_info_regression(df[X_cols], df['basis_weight'])\n",
                    "mi_df = pd.DataFrame({'Sensor': X_cols, 'MI Score': mi_scores}).sort_values('MI Score', ascending=False)\n",
                    "plt.figure(figsize=(8, 4))\n",
                    "sns.barplot(data=mi_df, x='MI Score', y='Sensor', palette='viridis')\n",
                    "plt.title('Mutual Information Scores w.r.t Basis Weight')\n",
                    "plt.show()"
                ]
            },
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": ["## 5. Variance Inflation Factor (VIF) - Multicollinearity Check"]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "vif_data = pd.DataFrame()\n",
                    "vif_data['Feature'] = X_cols\n",
                    "vif_data['VIF'] = [variance_inflation_factor(df[X_cols].values, i) for i in range(len(X_cols))]\n",
                    "vif_data.sort_values('VIF', ascending=False)"
                ]
            }
        ],
        "metadata": {
            "language_info": {"name": "python"}
        },
        "nbformat": 4,
        "nbformat_minor": 2
    }

    output_path = os.path.join(os.path.dirname(__file__), '../notebooks/eda.ipynb')
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, 'w') as f:
        json.dump(notebook_struct, f, indent=2)
    print(f"eda.ipynb successfully generated at {output_path}")

def generate_model_notebook():
    notebook_struct = {
        "cells": [
            {
                "cell_type": "markdown",
                "metadata": {},
                "source": [
                    "# Model Training & Multi-Horizon Evaluation\n",
                    "Trains Random Forest, HistGradientBoosting, and GradientBoosting models for predicting ",
                    "Basis Weight at +30s, +60s, and +120s lead times."
                ]
            },
            {
                "cell_type": "code",
                "execution_count": None,
                "metadata": {},
                "outputs": [],
                "source": [
                    "from backend.model_trainer import train_and_evaluate_models\n",
                    "payload = train_and_evaluate_models()\n",
                    "print('Metrics Summary:', payload['metrics'])"
                ]
            }
        ],
        "metadata": {
            "language_info": {"name": "python"}
        },
        "nbformat": 4,
        "nbformat_minor": 2
    }

    output_path = os.path.join(os.path.dirname(__file__), '../notebooks/model_training.ipynb')
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, 'w') as f:
        json.dump(notebook_struct, f, indent=2)
    print(f"model_training.ipynb successfully generated at {output_path}")

if __name__ == '__main__':
    generate_eda_notebook()
    generate_model_notebook()
