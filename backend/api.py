"""
FastAPI Backend Server for Paper Grade Control & Process Optimization AI System.
Exposes REST endpoints for prediction, recommendation, SHAP explainability, LLM decision support,
digital twin simulation, historical case retrieval, and operator feedback audit.
"""

import os
import tempfile
os.environ["MPLCONFIGDIR"] = tempfile.mkdtemp()
import matplotlib
matplotlib.use('Agg')

import json
import pandas as pd
from typing import Dict, Any, Optional, List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.pipeline import clean_data, FEATURE_COLUMNS
from backend.predictor import PaperMachinePredictor
from backend.recommender import ControlRecommender
from backend.explain import ExplainabilityEngine
from backend.llm import LLMAssistant
from backend.digital_twin import DigitalTwinSimulator
from backend.similar_cases import SimilarCaseRetriever
from backend.db import record_feedback, get_feedback_history, get_feedback_summary, init_db

app = FastAPI(
    title="Paper Grade Control & Process Optimization AI API",
    description="Industrial AI Decision Support & Multi-Horizon Predictive Control Platform",
    version="2.0.0"
)

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database
init_db()

# Lazy global instances
_predictor = None
_recommender = None
_explainability = None
_llm_assistant = None
_digital_twin = None
_similar_retriever = None
_dataset_cache = None

def get_services():
    global _predictor, _recommender, _explainability, _llm_assistant, _digital_twin, _similar_retriever, _dataset_cache
    if _predictor is None:
        try:
            _predictor = PaperMachinePredictor()
            _recommender = ControlRecommender(_predictor)
            _explainability = ExplainabilityEngine(_predictor)
            _llm_assistant = LLMAssistant()
            _digital_twin = DigitalTwinSimulator(_predictor)
            _similar_retriever = SimilarCaseRetriever()
        except Exception as e:
            print(f"Service initialization error: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to load AI models: {str(e)}")

    data_path = os.path.join(os.path.dirname(__file__), '../data/paper_machine_sensors.csv')
    if _dataset_cache is None and os.path.exists(data_path):
        _dataset_cache = pd.read_csv(data_path)

    return _predictor, _recommender, _explainability, _llm_assistant, _digital_twin, _similar_retriever, _dataset_cache

# Request Pydantic Schemas
class SensorStateInput(BaseModel):
    pulp_flow: float = 1200.0
    machine_speed: float = 950.0
    steam_pressure: float = 4.2
    moisture_content: float = 6.5
    headbox_pressure: float = 2.4
    wire_speed: float = 948.0
    refining_energy: float = 45.0
    retention_aid: float = 1.8
    sizing_agent: float = 2.5
    ambient_temp: float = 22.0
    basis_weight: Optional[float] = 80.0

class WhatIfInput(BaseModel):
    current_sensors: Dict[str, float]
    overrides: Dict[str, float]

class FeedbackInput(BaseModel):
    predicted_bw: float
    alert_status: str
    action_taken: str # "Applied", "Ignored", "Not Useful"
    operator_notes: Optional[str] = ""
    recommended_deltas: Optional[List[Dict[str, Any]]] = []

@app.get("/api/health")
def health_check():
    predictor, _, _, _, _, _, df = get_services()
    return {
        "status": "online",
        "system": "Paper Grade Control AI Assistant",
        "dataset_rows": len(df) if df is not None else 0,
        "model_metrics": predictor.metrics
    }

@app.get("/api/latest-state")
def get_latest_sensor_state(index: Optional[int] = -1):
    _, _, _, _, _, _, df = get_services()
    if df is None:
        raise HTTPException(status_code=404, detail="Dataset not found")
    
    # Return recent slice for window processing
    recent_df = df.tail(30).to_dict(orient="records")
    latest_row = df.iloc[index].to_dict()
    return {
        "latest": latest_row,
        "recent_history": recent_df,
        "total_timesteps": len(df)
    }

@app.post("/api/predict")
def predict_basis_weight(input_data: Optional[Dict[str, Any]] = None):
    predictor, _, _, _, _, _, df = get_services()
    
    if input_data and "sensors" in input_data:
        # Single point override row built on recent history
        sensor_dict = input_data["sensors"]
        df_history = df.tail(25).copy()
        new_row = pd.DataFrame([sensor_dict])
        df_eval = pd.concat([df_history, new_row], ignore_index=True)
    else:
        df_eval = df.tail(30)

    res = predictor.predict_from_dataframe(df_eval)
    # Remove numpy non-serializable elements
    if 'latest_features' in res:
        del res['latest_features']
    return res

@app.post("/api/recommend")
def get_control_recommendation(input_data: Optional[Dict[str, Any]] = None):
    predictor, recommender, _, _, _, _, df = get_services()
    df_eval = df.tail(30)
    return recommender.generate_recommendations(df_eval)

@app.post("/api/explain")
def explain_predictions(input_data: Optional[Dict[str, Any]] = None):
    predictor, _, explainability, _, _, _, df = get_services()
    df_eval = df.tail(30)
    exp = explainability.explain_instance(df_eval)
    timeline = explainability.get_root_cause_timeline(df.tail(20), window_size=10)
    return {
        "shap_explanation": exp,
        "root_cause_timeline": timeline
    }

@app.post("/api/digital-twin")
def run_digital_twin(input_data: WhatIfInput):
    predictor, _, _, _, twin, _, df = get_services()
    df_eval = df.tail(25)
    return twin.simulate_what_if(df_eval, input_data.overrides)

@app.post("/api/similar-cases")
def get_similar_cases(sensors: Dict[str, float]):
    _, _, _, _, _, retriever, _ = get_services()
    return retriever.find_similar_cases(sensors, top_k=4)

@app.post("/api/llm-assistant")
def get_llm_advisory(input_data: Optional[Dict[str, Any]] = None):
    predictor, recommender, explainability, llm, _, _, df = get_services()
    df_eval = df.tail(30)
    pred_res = predictor.predict_from_dataframe(df_eval)
    recs = recommender.generate_recommendations(df_eval)
    exp = explainability.explain_instance(df_eval)

    latest_sensors = df_eval.iloc[-1][FEATURE_COLUMNS].to_dict()
    advisory = llm.generate_advisory(
        current_sensors=latest_sensors,
        predictions=pred_res['predictions'],
        shap_attributions=exp['top_attributions'],
        recommendations=recs
    )
    return advisory

@app.post("/api/feedback")
def submit_operator_feedback(feedback: FeedbackInput):
    fb_id = record_feedback(
        predicted_bw=feedback.predicted_bw,
        alert_status=feedback.alert_status,
        action_taken=feedback.action_taken,
        operator_notes=feedback.operator_notes or "",
        recommended_deltas=feedback.recommended_deltas or []
    )
    summary = get_feedback_summary()
    return {
        "status": "success",
        "feedback_id": fb_id,
        "summary": summary
    }

@app.get("/api/history")
def get_feedback_and_audit_history():
    history = get_feedback_history(limit=50)
    summary = get_feedback_summary()
    return {
        "feedback_logs": history,
        "summary": summary
    }

@app.get("/api/eda-summary")
def get_eda_summary():
    _, _, _, _, _, _, df = get_services()
    if df is None:
        raise HTTPException(status_code=404, detail="Dataset not found")

    numeric_cols = [c for c in df.columns if c not in ['timestamp']]
    corr_matrix = df[numeric_cols].corr().round(3).to_dict()

    return {
        "columns": numeric_cols,
        "correlation_matrix": corr_matrix,
        "sample_time_series": df[['timestamp', 'basis_weight', 'pulp_flow', 'machine_speed', 'steam_pressure']].tail(100).to_dict(orient="records")
    }
