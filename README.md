# Loan-Fraud-Detection

## Overview
This project focuses on **Loan Fraud Detection and Loan Repayment Prediction** using Machine Learning techniques. The goal of the project is to analyze historical loan applicant data and predict whether a borrower is likely to repay the loan or become a defaulter.

The project is based on a peer-to-peer lending platform dataset and aims to reduce the risk of Non-Performing Assets (NPAs) for lenders by identifying high-risk borrowers before loan approval.

---

## Project Domain
**Banking / Finance / Loan Prediction**

---

## Problem Statement
Peer-to-peer lending platforms face significant challenges in identifying trustworthy borrowers. Incorrect loan approvals can lead to increased NPAs (Non-Performing Assets), resulting in financial losses for investors and lending institutions.

The primary objective of this project is to:
- Predict whether a borrower will repay the loan
- Identify high-risk loan applicants
- Reduce loan default rates
- Improve decision-making for loan approval

---

## Business Requirement
PeerLoanKart is an NBFC (Non-Banking Financial Company) that facilitates peer-to-peer lending. It connects borrowers who need money with investors willing to lend money.

As an investor, it is important to invest in borrowers who have a high probability of repaying the loan.

### Key Issues
- Minimize NPAs (Non-Performing Assets)
- Improve loan approval accuracy
- Reduce financial risks for lenders
- Increase profitability through better lending decisions

---

## Solution Approach
The project uses **Machine Learning Classification Algorithms** to predict loan repayment behavior.

### Workflow
1. Data Collection
2. Data Cleaning and Preprocessing
3. Exploratory Data Analysis (EDA)
4. Feature Engineering
5. Model Building
6. Hyperparameter Tuning
7. Model Evaluation
8. Loan Repayment Prediction

The primary focus is on building a highly accurate model capable of identifying risky borrowers.

---

## Dataset Description

| Feature | Description |
|----------|-------------|
| credit.policy | 1 if customer meets credit underwriting criteria, otherwise 0 |
| purpose | Purpose of the loan |
| int.rate | Interest rate of the loan |
| installment | Monthly installment amount |
| log.annual.inc | Log of annual income |
| dti | Debt-to-income ratio |
| fico | FICO credit score |
| days.with.cr.line | Number of days borrower has had a credit line |
| revol.bal | Revolving balance |
| revol.util | Revolving line utilization rate |
| inq.last.6mths | Number of inquiries in last 6 months |
| delinq.2yrs | Number of past due payments in last 2 years |
| pub.rec | Number of derogatory public records |
| not.fully.paid | Target variable (1 = loan not fully paid) |

---

## Observations
The following observations were made during the analysis:

- Historical loan data is highly valuable for repayment prediction.
- Credit score and debt-related features significantly influence loan repayment behavior.
- Feature Engineering improves model performance.
- Hyperparameter tuning enhances prediction accuracy.
- Some borrowers with high interest rates are more likely to default.

---

## Findings
The project revealed several important findings:

- Machine Learning models can effectively predict loan repayment behavior.
- The most influential features include:
  - Credit Score (FICO)
  - Credit Policy
  - Interest Rate
  - Installment Amount
  - Annual Income
  - Debt-to-Income Ratio
- The developed model achieved high prediction accuracy.
- XGBoost (Extreme Gradient Boosting) provided strong performance for classification tasks.

---

## Insights
The developed model helps financial institutions make better lending decisions by identifying high-risk borrowers before loan approval.

### Business Benefits
- Reduction in NPAs
- Improved loan approval process
- Better risk management
- Increased profitability
- Smarter investment decisions

The project demonstrates how machine learning can significantly improve the efficiency and reliability of loan lending systems.

---

## Technologies Used
- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn
- XGBoost

---

## Machine Learning Algorithms Used
- Logistic Regression
- Decision Tree
- Random Forest
- XGBoost Classifier

---

## Project Structure

```bash
Loan-Fraud-Detection/
│
├── data/               # Dataset files
├── notebooks/          # Jupyter notebooks
├── models/             # Saved machine learning models
├── outputs/            # Prediction results and visualizations
├── requirements.txt    # Required dependencies
└── README.md
