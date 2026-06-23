# 🛡️ PeerLoanKart – Loan Fraud Detection System

PeerLoanKart is an end-to-end Machine Learning project that predicts whether a borrower is likely to repay a loan or default. The project combines an XGBoost-based prediction model with a FastAPI backend and a React frontend to deliver real-time loan risk assessments.

🌐 **Live Demo:** https://loan-fraud-detection.onrender.com/

---

## 📌 Overview

Loan fraud and loan default risks are major challenges in the financial industry. PeerLoanKart helps lenders make informed decisions by analyzing borrower information and predicting repayment risk using Machine Learning.

The system provides:

* Real-time loan risk prediction
* Interactive dashboard for predictions
* Model performance visualizations
* Feature importance analysis
* Loan risk assessment insights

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
PeerLoanKart-Loan-Fraud-Detection/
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

### Input Features

The model evaluates borrower information such as:

* Annual Income
* Loan Amount
* Interest Rate
* Debt-to-Income Ratio
* Employment Length
* Home Ownership
* Credit History
* Loan Purpose
* Credit Score
* Other financial indicators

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

The project uses historical loan application and repayment data for training and evaluation.

Example datasets:

```text
datasets/loan_data.csv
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

---

# 🚀 Running Locally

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

---

## 🔮 Future Enhancements

* Explainable AI (SHAP Integration)
* User Authentication System
* Prediction History Tracking
* Advanced Ensemble Models
* Cloud Database Integration
* Real Banking Dataset Integration

---

## 👨‍💻 Author

**Monil Chandgadhiya**

GitHub: https://github.com/Monil7828

🌐 Live Demo: https://loan-fraud-detection.onrender.com/

---

⭐ If you found this project useful, consider giving it a star on GitHub.
