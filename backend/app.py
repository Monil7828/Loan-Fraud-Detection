from __future__ import annotations

import json
import mimetypes
import pickle
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urlparse


ROOT = Path(__file__).resolve().parents[1]
FRONTEND_DIR = ROOT / "frontend"
GRAPH_DIR = FRONTEND_DIR / "public" / "graphs"
MODEL_PATH = Path(__file__).resolve().parent / "models" / "XG Boost"

PURPOSES = [
    "all_other",
    "credit_card",
    "debt_consolidation",
    "educational",
    "home_improvement",
    "major_purchase",
    "small_business",
]

FEATURE_COLUMNS = [
    "credit.policy",
    "int.rate",
    "installment",
    "log.annual.inc",
    "dti",
    "fico",
    "days.with.cr.line",
    "revol.bal",
    "revol.util",
    "inq.last.6mths",
    "delinq.2yrs",
    "pub.rec",
    "purpose_credit_card",
    "purpose_debt_consolidation",
    "purpose_educational",
    "purpose_home_improvement",
    "purpose_major_purchase",
    "purpose_small_business",
]

MODEL: Any | None = None
MODEL_ERROR: str | None = None
PANDAS: Any | None = None


def clamp(value: float, lower: float, upper: float) -> float:
    return max(lower, min(upper, value))


def parse_number(payload: dict[str, Any], key: str, default: float) -> float:
    try:
        value = float(payload.get(key, default))
    except (TypeError, ValueError):
        value = default
    if key == "int.rate" and value > 1:
        value = value / 100
    return value


def feature_row(payload: dict[str, Any]) -> dict[str, float]:
    purpose = str(payload.get("purpose", "debt_consolidation"))
    if purpose not in PURPOSES:
        purpose = "debt_consolidation"

    row = {
        "credit.policy": parse_number(payload, "credit.policy", 1),
        "int.rate": parse_number(payload, "int.rate", 0.12),
        "installment": parse_number(payload, "installment", 320),
        "log.annual.inc": parse_number(payload, "log.annual.inc", 10.9),
        "dti": parse_number(payload, "dti", 13.5),
        "fico": parse_number(payload, "fico", 710),
        "days.with.cr.line": parse_number(payload, "days.with.cr.line", 4200),
        "revol.bal": parse_number(payload, "revol.bal", 9500),
        "revol.util": parse_number(payload, "revol.util", 42),
        "inq.last.6mths": parse_number(payload, "inq.last.6mths", 1),
        "delinq.2yrs": parse_number(payload, "delinq.2yrs", 0),
        "pub.rec": parse_number(payload, "pub.rec", 0),
    }

    for name in PURPOSES[1:]:
        row[f"purpose_{name}"] = 1.0 if purpose == name else 0.0

    return {column: row[column] for column in FEATURE_COLUMNS}


def load_model() -> Any | None:
    global MODEL, MODEL_ERROR, PANDAS
    if MODEL is not None or MODEL_ERROR is not None:
        return MODEL

    try:
        import pandas as pd
        import sklearn.metrics._scorer as scorer

        PANDAS = pd
        if not hasattr(scorer, "_PredictScorer"):
            scorer._PredictScorer = scorer._Scorer

        with MODEL_PATH.open("rb") as model_file:
            MODEL = pickle.load(model_file)
    except Exception as exc:  # The app should still run for presentation mode.
        MODEL_ERROR = str(exc)
        MODEL = None

    return MODEL


def fallback_prediction(row: dict[str, float], purpose: str) -> dict[str, Any]:
    risk = 0.12
    risk += max(0, row["int.rate"] - 0.08) * 2.2
    risk += max(0, 690 - row["fico"]) / 360
    risk += max(0, row["dti"] - 12) / 95
    risk += max(0, row["revol.util"] - 35) / 145
    risk += row["inq.last.6mths"] * 0.025
    risk += row["delinq.2yrs"] * 0.055
    risk += row["pub.rec"] * 0.07
    risk += 0.16 if row["credit.policy"] == 0 else 0
    risk += 0.1 if purpose == "small_business" else 0
    risk = clamp(risk, 0.04, 0.92)

    return {
        "prediction": "Not Paid" if risk >= 0.5 else "Paid",
        "risk_probability": risk,
        "source": "backend demo fallback",
        "model_loaded": False,
        "message": "Install the ML requirements to use the saved XGBoost pickle.",
    }


def predict(payload: dict[str, Any]) -> dict[str, Any]:
    purpose = str(payload.get("purpose", "debt_consolidation"))
    row = feature_row(payload)
    model = load_model()

    if model is None or PANDAS is None:
        result = fallback_prediction(row, purpose)
        if MODEL_ERROR:
            result["message"] = f"Model unavailable: {MODEL_ERROR}"
        return result

    frame = PANDAS.DataFrame([[row[column] for column in FEATURE_COLUMNS]], columns=FEATURE_COLUMNS)
    prediction_value = int(model.predict(frame)[0])
    probability = None

    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(frame)[0]
        if len(probabilities) > 1:
            probability = float(probabilities[1])

    if probability is None:
        probability = 0.72 if prediction_value == 1 else 0.18

    return {
        "prediction": "Not Paid" if prediction_value == 1 else "Paid",
        "risk_probability": clamp(probability, 0.0, 1.0),
        "source": "saved XGBoost model",
        "model_loaded": True,
        "message": "Prediction generated by Pickle/XG Boost.",
    }


from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


app = FastAPI(
    title="PeerLoanKart Loan Risk API",
    description="Prediction API for the PeerLoanKart loan fraud and repayment risk project.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> dict[str, str]:
    return {
        "message": "PeerLoanKart Loan Risk API",
        "docs": "/docs",
        "health": "/api/health",
    }


@app.get("/api/health")
def health() -> dict[str, Any]:
    model = load_model()
    return {
        "ok": True,
        "model_loaded": model is not None,
        "model_path": str(MODEL_PATH),
        "message": MODEL_ERROR or "Ready",
    }


@app.get("/api/metrics")
def metrics() -> dict[str, Any]:
    return {
        "rows": 9578,
        "source_columns": 14,
        "not_fully_paid_rate": 0.16,
        "best_model": "XGBoost",
        "best_test_accuracy": 0.8707,
        "full_data_accuracy": 0.9402,
    }


@app.post("/api/predict")
def predict_route(payload: dict[str, Any]) -> dict[str, Any]:
    return predict(payload)


class LoanRiskHandler(BaseHTTPRequestHandler):
    server_version = "PeerLoanKartServer/1.0"

    def end_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        request_path = unquote(parsed.path)

        if request_path in {"/", "/index.html"}:
            self.serve_file(FRONTEND_DIR / "index.html")
            return

        if request_path == "/api/health":
            model = load_model()
            self.send_json({
                "ok": True,
                "model_loaded": model is not None,
                "model_path": str(MODEL_PATH),
                "message": MODEL_ERROR or "Ready",
            })
            return

        if request_path == "/api/metrics":
            self.send_json({
                "rows": 9578,
                "source_columns": 14,
                "not_fully_paid_rate": 0.16,
                "best_model": "XGBoost",
                "best_test_accuracy": 0.8707,
            })
            return

        frontend_candidate = FRONTEND_DIR / request_path.lstrip("/")
        if frontend_candidate.is_file():
            self.serve_file(frontend_candidate)
            return

        graph_prefix = "/Graphs & Visualization/"
        if request_path.startswith(graph_prefix):
            graph_name = request_path.removeprefix(graph_prefix)
            self.serve_file(GRAPH_DIR / graph_name)
            return

        self.send_error(404, "Not found")

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/predict":
            self.send_error(404, "Not found")
            return

        try:
            length = int(self.headers.get("Content-Length", 0))
            payload = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
            self.send_json(predict(payload))
        except Exception as exc:
            self.send_json({"error": str(exc)}, status=400)

    def serve_file(self, path: Path) -> None:
        try:
            resolved = path.resolve()
            allowed_roots = [FRONTEND_DIR.resolve(), GRAPH_DIR.resolve(), ROOT.resolve()]
            if not any(str(resolved).startswith(str(root)) for root in allowed_roots):
                self.send_error(403, "Forbidden")
                return
            if not resolved.is_file():
                self.send_error(404, "Not found")
                return

            content_type = mimetypes.guess_type(str(resolved))[0] or "application/octet-stream"
            content = resolved.read_bytes()
            self.send_response(200)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(content)))
            self.end_headers()
            self.wfile.write(content)
        except OSError as exc:
            self.send_error(500, str(exc))

    def send_json(self, data: dict[str, Any], status: int = 200) -> None:
        content = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(content)))
        self.end_headers()
        self.wfile.write(content)


def main() -> None:
    host = "127.0.0.1"
    port = 5000
    server = ThreadingHTTPServer((host, port), LoanRiskHandler)
    print(f"PeerLoanKart app running at http://{host}:{port}")
    print("Press Ctrl+C to stop.")
    server.serve_forever()


if __name__ == "__main__":
    main()
