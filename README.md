# 🛡️ PeerLoanKart – Loan Fraud Detection System

PeerLoanKart Loan Fraud Detection is an end-to-end Machine Learning project that predicts whether a borrower is likely to repay a loan or default. The project combines an XGBoost-based fraud/risk prediction model with a FastAPI backend and a React frontend to deliver real-time loan risk assessments.

🌐 **Live Demo:** https://loan-fraud-detection.onrender.com/

---

## 📌 Overview

Loan fraud and loan default risks are major challenges in the financial industry. PeerLoanKart helps lenders make informed decisions by analyzing borrower information and predicting repayment risk using Machine Learning.

The system provides:

* Real-time loan risk prediction
* Interactive dashboard for predictions
* Model performance visualizations
* Feature importance analysis
* API access for integration

---

## ✨ Features

* 🤖 Loan repayment risk prediction using XGBoost
* ⚡ Real-time predictions through FastAPI APIs
* 📊 Interactive React dashboard
* 📈 Exploratory Data Analysis (EDA) visualizations
* 🏆 Model comparison leaderboard
* 🎯 Feature importance analysis
* 📉 Confusion matrix and evaluation metrics
* 📝 Live loan-risk simulation form
* ☁️ Render-ready deployment setup
* 📱 Responsive UI for desktop and mobile

---

## 🏗️ Project Architecture

```text
User
 │
 ▼
React Frontend (Vite)
 │
 ▼
FastAPI Backend
 │
 ▼
XGBoost Model
 │
 ▼
Prediction Result
```

---

## 📂 Project Structure

```text
PeerLoanKart-Loan-Fraud-Detection-Datascience-Project/
│
├── backend/
│   ├── models/
│   ├── app.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── codes/
│   ├── notebooks/
│   └── model_training/
│
├── datasets/
│   ├── loan_data.csv
│   └── Loan Status Prediction.csv
│
└── README.md
```

---

## 🧠 Machine Learning Model

### Algorithm Used

* XGBoost Classifier

### Prediction Classes

| Output   | Meaning                               |
| -------- | ------------------------------------- |
| Paid     | Borrower is likely to repay the loan  |
| Not Paid | Borrower has a higher risk of default |

### Model Artifacts

The trained model is loaded from:

```text
backend/models/XG Boost
```

---

## 📊 Model Insights

The dashboard includes:

* Dataset overview
* Exploratory Data Analysis (EDA)
* Feature importance rankings
* Model leaderboard
* Confusion matrix
* Accuracy metrics
* Loan risk prediction simulator

---

## 📁 Dataset

### Main Dataset

```text
datasets/loan_data.csv
```

### Prediction Dataset

```text
datasets/Loan Status Prediction.csv
```

---

## 🛠️ Tech Stack

### Machine Learning

* Python
* Pandas
* NumPy
* Scikit-learn
* XGBoost

### Backend

* FastAPI
* Uvicorn

### Frontend

* React
* Vite
* JavaScript
* HTML5
* CSS3

### Deployment

* Render

---

# 🚀 Local Development Setup

## Backend Setup

Navigate to the backend folder:

```powershell
cd backend
```

Install dependencies:

```powershell
py -m pip install -r requirements.txt
```

Run the FastAPI server:

```powershell
py -m uvicorn app:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

### Available API Endpoints

```text
GET  /api/health
GET  /api/metrics
POST /api/predict
```

---

## Frontend Setup

Navigate to the frontend folder:

```powershell
cd frontend
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Frontend URL:

```text
http://127.0.0.1:5173
```

Default API URL used during local development:

```text
http://127.0.0.1:8000
```

---

# 🌐 Render Deployment

Deploy the frontend and backend as separate services from the same GitHub repository.

---

## Backend Deployment (Web Service)

Create a new **Web Service** on Render with:

```text
Root Directory: backend
Runtime: Python 3
Build Command: pip install -r requirements.txt
Start Command: uvicorn app:app --host 0.0.0.0 --port $PORT
Health Check Path: /api/health
```

Verify deployment:

```text
https://your-backend-service.onrender.com/api/health
```

---

## Frontend Deployment (Static Site)

Create a new **Static Site** on Render with:

```text
Root Directory: frontend
Build Command: npm install && npm run build
Publish Directory: dist
```

Add environment variable:

```text
VITE_API_BASE=https://your-backend-service.onrender.com
```

Redeploy the frontend after adding the variable.

---

## ⚠️ Important Notes

### Do Not Commit

```text
node_modules/
dist/
__pycache__/
```

### Local Development Only

```powershell
py -m uvicorn app:app --reload
```

### Render Production Command

```bash
uvicorn app:app --host 0.0.0.0 --port $PORT
```

---

## 📷 Application Features

* Home Dashboard
* Loan Risk Prediction Form
* Model Performance Metrics
* Feature Importance Visualization
* Confusion Matrix
* EDA Charts
* Risk Prediction Results

---

## 🔮 Future Enhancements

* Explainable AI (SHAP Integration)
* User Authentication System
* Prediction History Tracking
* REST API Documentation
* Advanced Ensemble Models
* Cloud Database Integration
* Real Banking Dataset Integration

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch

```bash
git checkout -b feature-name
```

3. Commit changes

```bash
git commit -m "Add feature"
```

4. Push to GitHub

```bash
git push origin feature-name
```

5. Open a Pull Request

---

## 👨‍💻 Author

**Monil Chandgadhiya**

GitHub: https://github.com/Monil7828

Project Repository:

https://github.com/Monil7828/Loan-Fraud-Detection

Live Application:

https://loan-fraud-detection.onrender.com/

---

⭐ If you found this project useful, please consider starring the repository.
