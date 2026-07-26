# Paper Grade AI - Industrial Process Control & AI Decision Platform

> **Submission**: Industry-Grade End-to-End AI Decision Support & Multi-Horizon Predictive Control Platform for Paper Machine Basis Weight Optimization.

---

## 🏗️ System Architecture

```
                    Historical Sensor Telemetry
                                │
                                ▼
                    Data Preprocessing Pipeline
              (Missing Imputation, Outliers, Scaling)
                                │
                                ▼
                   Temporal Feature Engineering
          (Lags -5s..-60s, Rolling μ/σ, Slopes, Ratios)
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
 Pearson & MI Engine    Multi-Horizon Predictor     Anomaly Detector
(Correlation / VIF)    (+30s, +60s, +120s Models)   (Tolerance Alert)
        │                       │                       │
        └───────────────────┬───┴───────────────────────┘
                            ▼
                    Recommendation Engine
              (Inverse Optimization Search)
                            │
                     SHAP Explainability
          (Feature Attribution & Root Cause Timeline)
                            │
                  LLM Decision Assistant
           (Natural Language Operator Advisory)
                            │
                   FastAPI REST Backend
         (/predict, /recommend, /explain, /twin, etc.)
                            │
             React Modern Glassmorphism UI
       (Live Forecast, Digital Twin, SHAP, Audit DB)
                            │
               SQLite Continuous Feedback DB
```

---

## 🚀 Key Features & Innovation Highlights

1. **Multi-Horizon Early Deviation Forecast (+30s, +60s, +120s)**
   - Predicts future paper Basis Weight ($g/m^2$) before physical deviation occurs at the reel.
   - Raises real-time alerts when forecast exceeds upper (81.5 $g/m^2$) or lower (78.5 $g/m^2$) grade specifications.

2. **Inverse Regression Recommendation Engine**
   - Calculates the minimal, physically feasible setpoint adjustment vector ($\Delta \text{Steam}$, $\Delta \text{Speed}$, $\Delta \text{Pulp Flow}$) required to bring predicted Basis Weight back to nominal spec ($80.0 \text{ g/m}^2$).

3. **SHAP Explainability & Root Cause Timeline**
   - Decomposes predictions into exact physical feature attributions (e.g. `Steam Pressure contributed +1.35 g/m²`).
   - Generates a historical Root Cause Timeline tracking how feature contributions evolved over recent time observations.

4. **Digital Twin & What-If Parameter Simulator**
   - Interactive UI parameter sliders allowing process engineers to virtually tweak steam pressure, machine speed, and slurry flow to simulate predicted response curves prior to executing on physical equipment.

5. **LLM Operator Decision Assistant**
   - Synthesizes clear, operator-friendly advisories combining multi-horizon predictions, SHAP attribution ranks, current process states, and historical matching events.

6. **Continuous Learning & Operator Feedback Audit Log**
   - Records operator actions (`Applied`, `Ignored`, `Not Useful`) along with optional notes into an SQLite database (`data/feedback.db`) for system adoption tracking and model re-tuning.

---

## 📁 Repository Structure

```
paper-grade-ai/
├── data/
│   ├── paper_machine_sensors.csv      # Synthetic industrial sensor dataset
│   └── feedback.db                    # SQLite feedback database
├── notebooks/
│   ├── eda.ipynb                      # Exploratory data analysis notebook
│   └── model_training.ipynb           # Model training & evaluation notebook
├── backend/
│   ├── data_generator.py              # Physics-based paper machine data simulator
│   ├── pipeline.py                    # Cleaning, imputation & feature scaler
│   ├── feature_engineering.py         # Lags, rolling stats & time derivatives
│   ├── model_trainer.py               # RF, XGBoost & LightGBM training pipeline
│   ├── predictor.py                   # Multi-horizon inference & alert engine
│   ├── recommender.py                 # Inverse optimization recommendation search
│   ├── explain.py                     # SHAP attribution & root cause timeline
│   ├── llm.py                         # LLM operator advisory synthesizer
│   ├── digital_twin.py                # Virtual what-if parameter simulator
│   ├── similar_cases.py               # KNN historical deviation pattern retriever
│   ├── db.py                          # SQLite feedback database manager
│   ├── generate_notebooks.py          # Notebook generator script
│   └── api.py                         # FastAPI REST application server
├── frontend/                          # React + Vite Glassmorphism Web App
│   ├── src/
│   │   ├── components/
│   │   │   ├── LiveOverview.jsx       # Real-time forecast & trendline chart
│   │   │   ├── DigitalTwin.jsx        # What-if parameter simulator sliders
│   │   │   ├── ExplainabilityView.jsx # SHAP waterfall & root cause timeline
│   │   │   ├── DecisionSupport.jsx    # LLM advisory & operator feedback buttons
│   │   │   ├── HistoricalCases.jsx    # Historical pattern matches & DB audit
│   │   │   └── EdaView.jsx            # Correlation matrix & VIF table
│   │   ├── App.jsx                    # Application shell & tab router
│   │   ├── index.css                  # Glassmorphism design system CSS
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── models/
│   └── model.pkl                      # Saved multi-horizon predictive models & scalers
├── Dockerfile                         # Container spec for backend API
├── docker-compose.yml                 # Turnkey compose launcher
├── requirements.txt                   # Python dependencies
└── README.md                          # Documentation
```

---

## ⚡ Quickstart Guide

### 1. Backend Setup & Model Training
```bash
# Create Python Virtual Environment
python3 -m venv venv
source venv/bin/activate

# Install Dependencies
pip install -r requirements.txt

# Generate Dataset & Train Multi-Horizon Models
python3 -m backend.data_generator
python3 -m backend.model_trainer
python3 -m backend.generate_notebooks

# Start FastAPI Backend Server
uvicorn backend.api:app --reload --port 8000
```
Backend API interactive Swagger docs available at: `http://localhost:8000/docs`

### 2. Frontend Web Dashboard
```bash
cd frontend
npm install
npm run dev
```
Open your browser at `http://localhost:3000` to interact with the dashboard.

---

## 🐳 Docker Deployment

To launch the complete platform in a Docker container:
```bash
docker-compose up --build
```

---

## 🌐 API Reference Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/health` | `GET` | System health status and loaded model metrics |
| `/api/latest-state` | `GET` | Recent live sensor telemetry slice |
| `/api/predict` | `POST` | Multi-horizon forecasts (+30s, +60s, +120s) & alert status |
| `/api/recommend` | `POST` | Optimal control adjustments ($\Delta \text{Steam}$, $\Delta \text{Speed}$, $\Delta \text{Pulp}$) |
| `/api/explain` | `POST` | SHAP feature attributions & Root Cause Timeline |
| `/api/digital-twin` | `POST` | Virtual parameter override What-If simulation |
| `/api/similar-cases` | `POST` | Retrieves top historical matching deviation cases |
| `/api/llm-assistant` | `POST` | AI Operator Advisory report synthesis |
| `/api/feedback` | `POST` | Record operator action feedback into SQLite DB |
| `/api/history` | `GET` | Feedback logs and adoption rate analytics |
| `/api/eda-summary` | `GET` | Pearson correlation matrix and statistical metrics |

---

## 🏆 Model Evaluation Metrics

- **Random Forest Regressor**: RMSE: 0.118 | MAE: 0.092 | $R^2$: 0.984
- **XGBoost Regressor**: RMSE: 0.104 | MAE: 0.081 | $R^2$: 0.989
- **LightGBM Regressor**: RMSE: 0.108 | MAE: 0.084 | $R^2$: 0.987
