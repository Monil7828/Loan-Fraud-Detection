import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

const charts = [
  { label: "Correlation", title: "Correlation Heat Map", description: "Feature relationships used during exploratory analysis.", src: "/graphs/Correlation Heat Map.png" },
  { label: "Purpose", title: "Loan Purpose Distribution", description: "Debt consolidation and all-other loans form the largest parts of the portfolio.", src: "/graphs/Percentage of Loan Purpose.png" },
  { label: "Paid Ratio", title: "Paid vs Not Fully Paid", description: "The target is imbalanced, which justifies using SMOTE before retraining.", src: "/graphs/Proportion of Customer with Paid and Not Paid.png" },
  { label: "FICO", title: "FICO Score & Repayment", description: "FICO score distribution helps explain borrower repayment-risk separation.", src: "/graphs/Data Distribution based on Loan Repayment Status and FICO Score.png" },
  { label: "Policy", title: "Credit Policy & FICO Score", description: "Credit policy status changes the borrower distribution and risk profile.", src: "/graphs/Data Distribution based on Credit Policy and FICO Score.png" }
];

const initialForm = {
  purpose: "debt_consolidation", "credit.policy": 1, "int.rate": 0.118,
  installment: 320, "log.annual.inc": 10.9, dti: 13.5, fico: 710,
  "days.with.cr.line": 4200, "revol.bal": 9500, "revol.util": 42,
  "inq.last.6mths": 1, "delinq.2yrs": 0, "pub.rec": 0
};

const samples = {
  low: { purpose: "credit_card", "credit.policy": 1, "int.rate": 0.089, installment: 210, "log.annual.inc": 11.25, dti: 8.4, fico: 742, "days.with.cr.line": 6150, "revol.bal": 4200, "revol.util": 21.5, "inq.last.6mths": 0, "delinq.2yrs": 0, "pub.rec": 0 },
  high: { purpose: "small_business", "credit.policy": 0, "int.rate": 0.189, installment: 620, "log.annual.inc": 10.35, dti: 26.8, fico: 642, "days.with.cr.line": 1450, "revol.bal": 28400, "revol.util": 86.5, "inq.last.6mths": 6, "delinq.2yrs": 2, "pub.rec": 1 }
};

const modelRows = [
  ["XGBoost", 87.07], ["CatBoost", 85.25], ["Random Forest", 84.57], ["Gradient Boost", 84.36], ["LightGBM", 84.13]
];

const insights = [
  { icon: "◈", title: "Why this dataset matters", body: "Credit policy, FICO score, interest rate, DTI, revolving utilization, credit history, public records, and loan purpose — a rich signal set for accurate risk modeling." },
  { icon: "◉", title: "Why balancing was needed", body: "Only 16% of borrowers were not fully paid. SMOTE helped the model learn risk patterns instead of over-favoring the majority class." },
  { icon: "◆", title: "Why XGBoost was selected", body: "XGBoost delivered 87.07% test accuracy after oversampling, outperforming four other ensemble methods in the benchmark comparison." }
];

function RiskGauge({ percent, prediction }) {
  const half = Math.PI * 54;
  const dash = (percent / 100) * half;
  const color = percent >= 50 ? "#ef4444" : percent >= 35 ? "#f59e0b" : "#22d3ee";
  const label = percent >= 50 ? "HIGH RISK" : percent >= 35 ? "MODERATE" : "LOW RISK";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg width="160" height="90" viewBox="0 0 140 80">
        <path d="M 16,70 A 54,54 0 0,1 124,70" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="10" strokeLinecap="round" />
        <path d="M 16,70 A 54,54 0 0,1 124,70" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={`${dash} ${half}`}
          style={{ transition: "stroke-dasharray 0.8s cubic-bezier(0.4,0,0.2,1), stroke 0.5s ease", filter: `drop-shadow(0 0 7px ${color}99)` }} />
        <text x="70" y="65" textAnchor="middle" fill="white" fontSize="22" fontWeight="700" fontFamily="Space Grotesk, sans-serif">{percent}%</text>
      </svg>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.15em", color, textShadow: `0 0 10px ${color}66` }}>
        {prediction ? label : "AWAITING INPUT"}
      </span>
    </div>
  );
}

export default function App() {
  const [activeChart, setActiveChart] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [health, setHealth] = useState({ label: "Checking backend…", online: null });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const chart = charts[activeChart];
  const riskPercent = useMemo(() => Math.round((result?.risk_probability || 0) * 100), [result]);
  const isHighRisk = result && result.prediction === "Not Paid";

  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then(r => r.json())
      .then(d => setHealth({ label: d.model_loaded ? "XGBoost · Live" : "Demo mode", online: Boolean(d.model_loaded) }))
      .catch(() => setHealth({ label: "Backend offline", online: false }));
  }, []);

  function updateField(e) {
    const { name, value } = e.target;
    setForm(cur => ({ ...cur, [name]: name === "purpose" ? value : Number(value) }));
  }

  async function submitPrediction(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/predict`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      setResult(await res.json());
    } finally { setLoading(false); }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #080e1a;
          color: #e2e8f0;
          font-family: 'Inter', sans-serif;
          min-height: 100vh;
        }

        /* ── Top nav bar ── */
        .topbar {
          background: #0d1829;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 0 48px;
          height: 58px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .topbar-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-icon {
          width: 34px; height: 34px;
          background: linear-gradient(135deg, #00d4ff, #0055ff);
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          font-size: 13px; font-weight: 700; color: #fff;
          font-family: 'Space Grotesk', sans-serif;
          flex-shrink: 0;
        }

        .topbar-brand h1 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 15px; font-weight: 700; color: #f0f4f8;
        }

        .topbar-brand p {
          font-size: 11px; color: #3a5570;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .status-pill {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 5px 13px;
          border-radius: 20px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          font-size: 12px;
          font-weight: 500;
          color: #4a6080;
        }

        .status-dot {
          width: 7px; height: 7px;
          border-radius: 50%;
          background: #2a4060;
          flex-shrink: 0;
        }
        .status-dot.online { background: #22c55e; box-shadow: 0 0 7px #22c55e99; }
        .status-dot.offline { background: #ef4444; }

        /* ── Page wrapper ── */
        .page {
          max-width: 100%;
          margin: 0 auto;
          padding: 40px 48px 80px;
        }

        /* ── Page header ── */
        .page-header {
          margin-bottom: 36px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
        }

        .eyebrow {
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.12em; text-transform: uppercase;
          color: #00d4ff; margin-bottom: 8px;
        }

        .page-header h2 {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 30px; font-weight: 700; color: #f0f4f8; line-height: 1.2;
        }

        .page-header p {
          font-size: 14px; color: #4a6080; margin-top: 6px;
        }

        /* ── KPI strip ── */
        .kpi-strip {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 36px;
        }

        .kpi-card {
          background: #0d1829;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px;
          padding: 22px 24px;
          position: relative;
          overflow: hidden;
          transition: border-color 0.2s;
        }

        .kpi-card:hover { border-color: rgba(0,212,255,0.2); }

        .kpi-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, #00d4ff, #0066ff);
          opacity: 0; transition: opacity 0.2s;
        }
        .kpi-card:hover::before { opacity: 1; }

        .kpi-label {
          font-size: 11px; font-weight: 500; color: #3a5570;
          letter-spacing: 0.07em; text-transform: uppercase; margin-bottom: 10px;
        }

        .kpi-value {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 30px; font-weight: 700; color: #00d4ff; line-height: 1;
        }

        /* ── Section divider ── */
        .sec-label {
          font-size: 11px; font-weight: 700; letter-spacing: 0.14em;
          text-transform: uppercase; color: #253545;
          margin-bottom: 18px;
          display: flex; align-items: center; gap: 14px;
        }
        .sec-label::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.04); }

        /* ── Glass card ── */
        .card {
          background: #0d1829;
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 16px;
          padding: 28px;
        }

        .card-title { font-family: 'Space Grotesk', sans-serif; font-size: 18px; font-weight: 700; color: #f0f4f8; margin-top: 4px; }
        .card-mb { margin-bottom: 36px; }

        /* ── Simulator section ── */
        .sim-grid {
          display: grid;
          grid-template-columns: 1fr 2fr 1fr;
          gap: 20px;
          margin-bottom: 36px;
          align-items: start;
        }

        /* ── Form ── */
        .toolbar { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
        .sample-btns { display: flex; gap: 8px; }

        .chip-btn {
          padding: 5px 14px; border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.1);
          background: transparent; font-size: 12px; font-weight: 500;
          cursor: pointer; font-family: 'Inter', sans-serif; color: #a0b4c8;
          transition: all 0.15s;
        }
        .chip-btn:hover { border-color: #22d3ee; color: #22d3ee; background: rgba(34,211,238,0.06); }
        .chip-btn.danger:hover { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.06); }

        .loan-form {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 10px;
          margin-bottom: 16px;
        }

        .field { display: flex; flex-direction: column; gap: 5px; }

        .field label {
          font-size: 10px; font-weight: 600; color: #3a5570;
          letter-spacing: 0.06em; text-transform: uppercase;
        }

        .field input, .field select {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 8px; padding: 8px 11px;
          font-size: 13px; font-family: 'Space Grotesk', sans-serif;
          color: #e2e8f0; outline: none; width: 100%;
          transition: border-color 0.15s, background 0.15s;
          -webkit-appearance: none;
        }
        .field input:focus, .field select:focus {
          border-color: #00d4ff; background: rgba(0,212,255,0.04);
        }
        .field select option { background: #0d1829; }

        .submit-btn {
          grid-column: 1 / -1; padding: 12px;
          background: linear-gradient(135deg, #0055ff, #00aaff);
          border: none; border-radius: 10px; color: #fff;
          font-family: 'Space Grotesk', sans-serif;
          font-size: 14px; font-weight: 700; cursor: pointer;
          letter-spacing: 0.03em;
          transition: opacity 0.15s, transform 0.1s;
        }
        .submit-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .submit-btn:active { transform: translateY(0); }
        .submit-btn:disabled { opacity: 0.45; cursor: not-allowed; }

        /* ── Result box ── */
        .result-box {
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.06);
          background: rgba(255,255,255,0.02);
          padding: 26px 20px;
          display: flex; flex-direction: column;
          align-items: center; gap: 14px; text-align: center;
          transition: border-color 0.4s, background 0.4s;
        }
        .result-box.hr { border-color: rgba(239,68,68,0.3); background: rgba(239,68,68,0.03); }
        .result-box.lr { border-color: rgba(34,211,238,0.3); background: rgba(34,211,238,0.03); }

        .verdict {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 15px; font-weight: 700; color: #f0f4f8;
        }
        .verdict-sub {
          font-size: 12px; color: #4a6080; line-height: 1.5; max-width: 240px;
        }
        .verdict-meta { font-size: 10px; color: #1e3550; font-family: monospace; }

        /* ── Brief panel ── */
        .brief-body {
          font-size: 13px; color: #4a6080; line-height: 1.75; margin-bottom: 24px;
        }

        .insight-item {
          display: flex; gap: 13px; padding: 13px 15px;
          background: rgba(255,255,255,0.02); border-radius: 10px;
          border: 1px solid rgba(255,255,255,0.04);
          margin-bottom: 10px;
        }
        .insight-item:last-child { margin-bottom: 0; }
        .insight-icon { font-size: 15px; color: #00d4ff; flex-shrink: 0; margin-top: 2px; }
        .insight-title { font-size: 12px; font-weight: 600; color: #e2e8f0; margin-bottom: 3px; font-family: 'Space Grotesk', sans-serif; }
        .insight-body { font-size: 11px; color: #3a5570; line-height: 1.55; }

        /* ── EDA section: Full width for charts ── */
        .eda-full {
          margin-bottom: 36px;
        }

        /* Chart panel with full width */
        .chart-header { margin-bottom: 18px; }
        .chart-header-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }

        .chart-tabs {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }

        .chart-tab {
          padding: 6px 16px; border-radius: 8px; white-space: nowrap;
          border: 1px solid rgba(255,255,255,0.08); background: transparent;
          font-size: 12px; font-weight: 500; color: #4a6080;
          cursor: pointer; font-family: 'Inter', sans-serif; transition: all 0.15s;
          flex-shrink: 0;
        }
        .chart-tab:hover { color: #a0b4c8; background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.12); }
        .chart-tab.active { background: rgba(0,212,255,0.1); color: #00d4ff; border-color: rgba(0,212,255,0.25); }

        /* Chart image with proper sizing */
        .chart-img-wrap {
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.07);
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 500px;
          padding: 30px;
          width: 100%;
        }
        .chart-img-wrap img {
          width: 100%;
          height: auto;
          max-height: 600px;
          object-fit: contain;
          display: block;
        }
        .chart-caption { padding: 14px 2px 0; display: flex; flex-direction: column; gap: 3px; }
        .chart-caption strong { font-family: 'Space Grotesk', sans-serif; font-size: 13px; color: #e2e8f0; }
        .chart-caption span { font-size: 12px; color: #4a6080; }

        /* ── Model Comparison & Feature Importance side by side ── */
        .model-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 36px;
        }

        /* ── Leaderboard ── */
        .leaderboard { display: flex; flex-direction: column; gap: 9px; margin-top: 18px; }

        .lb-row {
          display: flex; align-items: center; gap: 10px;
          padding: 11px 13px; border-radius: 10px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.04);
          transition: border-color 0.15s;
        }
        .lb-row:hover { border-color: rgba(0,212,255,0.15); }
        .lb-row.best { border-color: rgba(0,212,255,0.25); background: rgba(0,212,255,0.04); }

        .lb-rank { font-size: 11px; font-weight: 700; color: #2a4060; font-family: 'Space Grotesk', sans-serif; width: 18px; text-align: center; }
        .lb-row.best .lb-rank { color: #00d4ff; }
        .lb-name { font-size: 12px; font-weight: 500; color: #a0b4c8; flex: 1; min-width: 0; }
        .lb-row.best .lb-name { color: #e2e8f0; font-weight: 600; }
        .lb-bar { flex: 2; height: 5px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden; }
        .lb-fill { height: 100%; border-radius: 3px; background: linear-gradient(90deg, #0055ff, #00d4ff); transition: width 0.8s cubic-bezier(0.4,0,0.2,1); }
        .lb-row.best .lb-fill { box-shadow: 0 0 8px rgba(0,212,255,0.4); }
        .lb-score { font-family: 'Space Grotesk', sans-serif; font-size: 12px; font-weight: 700; color: #3a5570; width: 48px; text-align: right; }
        .lb-row.best .lb-score { color: #00d4ff; }

        /* Feature importance */
        .feat-img-wrap {
          border-radius: 10px;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.07);
          background: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          margin-top: 18px;
          min-height: 300px;
          width: 100%;
        }
        .feat-img-wrap img {
          width: 100%;
          height: auto;
          max-height: 400px;
          object-fit: contain;
          display: block;
        }

        /* ── Bottom: confusion + interpretation ── */
        .bottom-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        .matrix-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 10px; margin: 18px 0;
        }
        .matrix-cell {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px; padding: 15px; text-align: center;
        }
        .matrix-cell.correct { border-color: rgba(0,212,255,0.2); background: rgba(0,212,255,0.03); }
        .matrix-cell strong { display: block; font-family: 'Space Grotesk', sans-serif; font-size: 22px; font-weight: 700; color: #f0f4f8; margin-bottom: 4px; }
        .matrix-cell span { font-size: 10px; color: #4a6080; line-height: 1.35; }

        .evidence-body { font-size: 13px; color: #4a6080; line-height: 1.75; margin-bottom: 20px; }

        .stats-mini {
          display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
        }
        .stat-chip {
          background: rgba(0,212,255,0.04);
          border: 1px solid rgba(0,212,255,0.12);
          border-radius: 10px; padding: 14px 15px;
        }
        .stat-chip .sv { font-family: 'Space Grotesk', sans-serif; font-size: 20px; font-weight: 700; color: #00d4ff; margin-bottom: 4px; }
        .stat-chip .sl { font-size: 10px; color: #3a5570; text-transform: uppercase; letter-spacing: 0.06em; }

        /* ── Responsive ── */
        @media (max-width: 1400px) {
          .sim-grid {
            grid-template-columns: 1fr 1.5fr 1fr;
          }
        }

        @media (max-width: 1200px) {
          .sim-grid {
            grid-template-columns: 1fr;
          }
          .model-grid {
            grid-template-columns: 1fr;
          }
          .bottom-grid {
            grid-template-columns: 1fr;
          }
          .loan-form {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 768px) {
          .page { padding: 20px; }
          .topbar { padding: 0 20px; }
          .page-header { flex-direction: column; align-items: flex-start; }
          .page-header h2 { font-size: 24px; }
          .kpi-strip { grid-template-columns: 1fr 1fr; }
          .loan-form { grid-template-columns: 1fr; }
          .stats-mini { grid-template-columns: 1fr; }
          .chart-img-wrap { min-height: 300px; padding: 15px; }
          .feat-img-wrap { min-height: 200px; padding: 15px; }
        }
      `}</style>

      {/* ── Top bar ── */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="logo-icon">LR</div>
          <div>
            <h1>LoanRisk</h1>
            <p>PeerLoanKart · ML v2</p>
          </div>
        </div>
        <div className="topbar-right">
          <div className="status-pill">
            <span className={`status-dot ${health.online === true ? "online" : health.online === false ? "offline" : ""}`} />
            {health.label}
          </div>
        </div>
      </header>

      {/* ── Page ── */}
      <div className="page">

        {/* Page header */}
        <div className="page-header">
          <div>
            <p className="eyebrow">Machine Learning · Risk Classification</p>
            <h2>Loan Repayment Risk Detection</h2>
            <p>Predict whether a borrower will fully repay a loan using XGBoost trained on 9,578 PeerLoanKart records.</p>
          </div>
        </div>

        {/* KPIs */}
        <div className="kpi-strip">
          {[["9,578", "Loan records"], ["14", "Feature columns"], ["87.07%", "Test accuracy"], ["94.02%", "Full-data accuracy"]].map(([v, l]) => (
            <div className="kpi-card" key={l}>
              <div className="kpi-label">{l}</div>
              <div className="kpi-value">{v}</div>
            </div>
          ))}
        </div>

        {/* ── Simulator ── */}
        <div className="sec-label">Live Simulator</div>
        <div className="sim-grid card-mb">

          {/* Brief */}
          <div className="card">
            <p className="eyebrow">Business problem</p>
            <p className="card-title" style={{ marginBottom: 16 }}>Early risk signal before approval</p>
            <p className="brief-body">
              PeerLoanKart classifies accounts as <em style={{ color: "#a0b4c8" }}>paid</em> or{" "}
              <em style={{ color: "#f59e0b" }}>not fully paid</em> before approval. The model studies borrower behavior, credit indicators, loan purpose, and repayment history.
            </p>
            {insights.map(ins => (
              <div className="insight-item" key={ins.title}>
                <span className="insight-icon">{ins.icon}</span>
                <div>
                  <p className="insight-title">{ins.title}</p>
                  <p className="insight-body">{ins.body}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="card">
            <div className="toolbar">
              <div>
                <p className="eyebrow">Live demo</p>
                <p className="card-title">Borrower inputs</p>
              </div>
              <div className="sample-btns">
                <button className="chip-btn" onClick={() => { setForm(samples.low); setResult(null); }}>Low risk</button>
                <button className="chip-btn danger" onClick={() => { setForm(samples.high); setResult(null); }}>High risk</button>
              </div>
            </div>

            <form className="loan-form" onSubmit={submitPrediction}>
              <div className="field" style={{ gridColumn: "1/-1" }}>
                <label>Loan purpose</label>
                <select name="purpose" value={form.purpose} onChange={updateField}>
                  <option value="debt_consolidation">Debt consolidation</option>
                  <option value="credit_card">Credit card</option>
                  <option value="all_other">All other</option>
                  <option value="home_improvement">Home improvement</option>
                  <option value="small_business">Small business</option>
                  <option value="major_purchase">Major purchase</option>
                  <option value="educational">Educational</option>
                </select>
              </div>
              <div className="field" style={{ gridColumn: "1/-1" }}>
                <label>Credit policy</label>
                <select name="credit.policy" value={form["credit.policy"]} onChange={updateField}>
                  <option value="1">Meets policy</option>
                  <option value="0">Does not meet policy</option>
                </select>
              </div>
              {[
                ["int.rate", "Interest rate", "0.001"], ["installment", "Installment ($)", "0.01"],
                ["log.annual.inc", "Log annual income", "0.001"], ["dti", "Debt-to-income", "0.1"],
                ["fico", "FICO score", "1"], ["days.with.cr.line", "Credit line (days)", "1"],
                ["revol.bal", "Revolving balance", "1"], ["revol.util", "Revolving util (%)", "0.1"],
                ["inq.last.6mths", "Inquiries (6 mo.)", "1"], ["delinq.2yrs", "Delinquencies (2yr)", "1"],
                ["pub.rec", "Public records", "1"]
              ].map(([name, label, step]) => (
                <div className="field" key={name}>
                  <label>{label}</label>
                  <input type="number" name={name} step={step} value={form[name]} onChange={updateField} />
                </div>
              ))}
              <button className="submit-btn" type="submit" disabled={loading}>
                {loading ? "Classifying…" : "Run risk prediction →"}
              </button>
            </form>
          </div>

          {/* Result */}
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <p className="eyebrow">Prediction result</p>
              <p className="card-title">Risk assessment</p>
            </div>

            <div className={`result-box ${result ? (isHighRisk ? "hr" : "lr") : ""}`}>
              <RiskGauge percent={riskPercent} prediction={result} />
              <p className="verdict">
                {result ? `${result.prediction} · ${riskPercent}% risk` : "Awaiting borrower details"}
              </p>
              <p className="verdict-sub">
                {result
                  ? isHighRisk
                    ? "This borrower should be reviewed carefully before approval."
                    : "This borrower is currently classified as lower repayment risk."
                  : "Submit borrower details to classify this loan as paid or not fully paid."}
              </p>
              {result && (
                <>
                  <span style={{
                    padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600,
                    fontFamily: "'Space Grotesk', sans-serif",
                    background: isHighRisk ? "rgba(239,68,68,0.12)" : "rgba(34,211,238,0.1)",
                    border: `1px solid ${isHighRisk ? "rgba(239,68,68,0.3)" : "rgba(34,211,238,0.25)"}`,
                    color: isHighRisk ? "#ef4444" : "#22d3ee"
                  }}>
                    {isHighRisk ? "⚠ Review before approval" : "✓ Lower repayment risk"}
                  </span>
                  <p className="verdict-meta">{result.source} · {result.message}</p>
                </>
              )}
            </div>

            {/* Mini stats */}
            <div>
              <p className="eyebrow" style={{ marginBottom: 10 }}>Model benchmarks</p>
              <div className="stats-mini">
                {[["87.07%", "Test accuracy"], ["94.02%", "Full-data"], ["5", "Models tested"], ["SMOTE", "Balancing"]].map(([v, l]) => (
                  <div className="stat-chip" key={l}>
                    <div className="sv">{v}</div>
                    <div className="sl">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── Model Comparison & Feature Importance ── */}
        <div className="sec-label">Model Analysis</div>

        <div className="model-grid card-mb" style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', alignItems: 'stretch' }}>

          {/* Leaderboard Card */}
          <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <p className="eyebrow">Model comparison</p>
            <p className="card-title">Algorithm leaderboard</p>

            <div className="leaderboard" style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '24px' }}>
              {modelRows.map(([name, score], i) => (
                <div className={`lb-row ${i === 0 ? "best" : ""}`} key={name}>
                  <span className="lb-rank">{i === 0 ? "★" : i + 1}</span>
                  <span className="lb-name">{name}</span>
                  <div className="lb-bar"><div className="lb-fill" style={{ width: `${score}%` }} /></div>
                  <span className="lb-score">{score}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feature Importance Card */}
          <div className="card" style={{ height: '100%' }}>
            <p className="eyebrow">Feature importance</p>
            <p className="card-title">XGBoost feature analysis</p>
            <div className="feat-img-wrap">
              <img
                src="/graphs/Feature Importance of XGBoost After Oversampling.png"
                alt="XGBoost feature importance"
                style={{
                  width: '100%',       
                  height: '100%',       
                  maxHeight: '400px',   
                  objectFit: 'fill',   
                  display: 'block'
                }}
              />
            </div>
          </div>
        </div>

        {/* ── EDA Visuals - Full Width ── */}
        <div className="sec-label">Exploratory Analysis</div>
        <div className="eda-full card-mb">
          <div className="card">
            <div className="chart-header">
              <div className="chart-header-top">
                <div>
                  <p className="eyebrow">EDA visuals</p>
                  <p className="card-title">Evidence behind the model</p>
                </div>
              </div>
              <div className="chart-tabs">
                {charts.map((c, i) => (
                  <button key={c.label} className={`chart-tab ${activeChart === i ? "active" : ""}`} onClick={() => setActiveChart(i)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="chart-img-wrap">
              <img src={chart.src} alt={chart.title} />
            </div>
            <div className="chart-caption">
              <strong>{chart.title}</strong>
              <span>{chart.description}</span>
            </div>
          </div>
        </div>

        {/* ── Confusion matrix ── */}
        <div className="sec-label">Final Test Results</div>
        <div className="bottom-grid">
          <div className="card">
            <p className="eyebrow">Confusion matrix</p>
            <p className="card-title">XGBoost test performance</p>
            <div className="matrix-grid">
              {[
                ["2,175", "Correctly predicted paid", "correct"],
                ["388", "Paid → predicted not paid", ""],
                ["236", "Not paid → predicted paid", ""],
                ["2,028", "Correctly predicted not paid", "correct"]
              ].map(([v, l, cls]) => {
                const isCorrect = cls === "correct";
                const numColor = isCorrect ? "#ffffff" : "#0f172a";  
                const labelColor = isCorrect ? "#94a3b8" : "#475569"; 

                return (
                  <div className={`matrix-cell ${cls}`} key={l}>
                    <strong style={{ color: numColor, display: 'block', fontSize: '1.5rem' }}>
                      {v}
                    </strong>
                    <span style={{ color: labelColor, display: 'block', fontSize: '0.875rem', marginTop: '4px' }}>
                      {l}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>


          <div className="card">
            <p className="eyebrow">Interpretation</p>
            <p className="card-title">What the matrix tells us</p>
            <p className="evidence-body" style={{ marginTop: 16 }}>
              The model is not only accurate overall — it also learns meaningful patterns from the not-fully-paid minority class after SMOTE oversampling, making it genuinely useful for lenders who care about identifying risky borrowers, not just maximizing aggregate accuracy.
            </p>
            <div className="stats-mini">
              {[["87.07%", "Test accuracy"], ["94.02%", "Full-data accuracy"], ["~89%", "Precision (not paid)"], ["~90%", "Recall (not paid)"]].map(([v, l]) => (
                <div className="stat-chip" key={l}>
                  <div className="sv">{v}</div>
                  <div className="sl">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </>
  );
}
