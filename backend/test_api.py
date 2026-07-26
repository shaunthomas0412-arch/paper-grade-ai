"""
API Verification Test Suite for Paper Grade AI FastAPI Service.
"""

from fastapi.testclient import TestClient
from backend.api import app

client = TestClient(app)

def test_api_endpoints():
    print("Testing /api/health...")
    res = client.get("/api/health")
    assert res.status_code == 200
    print("  -> Health Response:", res.json()["status"])

    print("Testing /api/latest-state...")
    res = client.get("/api/latest-state")
    assert res.status_code == 200
    print("  -> Latest State rows:", res.json()["total_timesteps"])

    print("Testing /api/predict...")
    res = client.post("/api/predict", json={})
    assert res.status_code == 200
    pred_data = res.json()
    print("  -> Predictions:", pred_data["predictions"])
    print("  -> Alert Status:", pred_data["alert_status"])

    print("Testing /api/recommend...")
    res = client.post("/api/recommend", json={})
    assert res.status_code == 200
    rec_data = res.json()
    print("  -> Recommendations count:", len(rec_data["recommendations"]))

    print("Testing /api/explain...")
    res = client.post("/api/explain", json={})
    assert res.status_code == 200
    exp_data = res.json()
    print("  -> Top SHAP features count:", len(exp_data["shap_explanation"]["top_attributions"]))

    print("Testing /api/digital-twin...")
    twin_payload = {
        "current_sensors": {"steam_pressure": 4.2, "machine_speed": 950.0},
        "overrides": {"steam_pressure": 4.4, "machine_speed": 940.0}
    }
    res = client.post("/api/digital-twin", json=twin_payload)
    assert res.status_code == 200
    print("  -> Simulated +30s forecast:", res.json()["simulated_predictions"]["30s"])

    print("Testing /api/similar-cases...")
    res = client.post("/api/similar-cases", json={"steam_pressure": 4.2})
    assert res.status_code == 200
    print("  -> Similar cases count:", len(res.json()))

    print("Testing /api/llm-assistant...")
    res = client.post("/api/llm-assistant", json={})
    assert res.status_code == 200
    print("  -> LLM Advisory Risk Level:", res.json()["risk_level"])

    print("Testing /api/feedback...")
    fb_payload = {
        "predicted_bw": 81.6,
        "alert_status": "HIGH_DEVIATION_RISK",
        "action_taken": "Applied",
        "operator_notes": "Reduced steam pressure by 0.15 bar, moisture stabilized",
        "recommended_deltas": [{"parameter": "steam_pressure", "delta": -0.15}]
    }
    res = client.post("/api/feedback", json=fb_payload)
    assert res.status_code == 200
    print("  -> Feedback ID:", res.json()["feedback_id"])

    print("Testing /api/history...")
    res = client.get("/api/history")
    assert res.status_code == 200
    print("  -> Feedback logs count:", len(res.json()["feedback_logs"]))

    print("Testing /api/eda-summary...")
    res = client.get("/api/eda-summary")
    assert res.status_code == 200
    print("  -> Correlation matrix columns:", len(res.json()["columns"]))

    print("\n✅ ALL 11 REST API ENDPOINTS VERIFIED SUCCESSFULLY!")

if __name__ == '__main__':
    test_api_endpoints()
