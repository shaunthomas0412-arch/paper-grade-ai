"""
SQLite Feedback Database for Continuous Learning and Operator Audit Log.
"""

import os
import sqlite3
import json
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), '../data/feedback.db')

def init_db(db_path=DB_PATH):
    os.makedirs(os.path.dirname(db_path), exist_ok=True)
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS operator_feedback (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            predicted_bw REAL NOT NULL,
            alert_status TEXT NOT NULL,
            action_taken TEXT NOT NULL,
            operator_notes TEXT,
            recommended_deltas TEXT
        )
    ''')
    conn.commit()
    conn.close()

def record_feedback(predicted_bw: float, alert_status: str, action_taken: str, operator_notes: str = "", recommended_deltas: list = None, db_path=DB_PATH):
    init_db(db_path)
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    ts = datetime.utcnow().isoformat()
    recs_str = json.dumps(recommended_deltas) if recommended_deltas else "[]"
    cursor.execute('''
        INSERT INTO operator_feedback (timestamp, predicted_bw, alert_status, action_taken, operator_notes, recommended_deltas)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (ts, predicted_bw, alert_status, action_taken, operator_notes, recs_str))
    conn.commit()
    feedback_id = cursor.lastrowid
    conn.close()
    return feedback_id

def get_feedback_history(limit=50, db_path=DB_PATH):
    init_db(db_path)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('''
        SELECT * FROM operator_feedback ORDER BY id DESC LIMIT ?
    ''', (limit,))
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

def get_feedback_summary(db_path=DB_PATH):
    init_db(db_path)
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    cursor.execute('''
        SELECT action_taken, COUNT(*) as count FROM operator_feedback GROUP BY action_taken
    ''')
    counts = dict(cursor.fetchall())
    conn.close()
    total = sum(counts.values()) if counts else 1
    return {
        'total_feedback': total if counts else 0,
        'applied': counts.get('Applied', 0),
        'ignored': counts.get('Ignored', 0),
        'not_useful': counts.get('Not Useful', 0),
        'adoption_rate': round((counts.get('Applied', 0) / (total if total > 0 else 1)) * 100.0, 1)
    }
