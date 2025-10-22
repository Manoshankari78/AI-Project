# 🤖 AI Finance Advisor

> An intelligent financial planning application powered by Machine Learning that helps users allocate monthly budgets across multiple financial goals with transparent, explainable AI recommendations.

![Tech Stack](https://img.shields.io/badge/React-18.2-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Python](https://img.shields.io/badge/Python-3.8+-yellow)
![MySQL](https://img.shields.io/badge/MySQL-8.0-orange)

---

## 📋 Problem Statement

Current financial advisors have significant limitations:
- **Robo-advisors** focus only on investment optimization, ignoring holistic planning
- **Budgeting apps** provide reactive insights without proactive strategies
- **AI platforms** lack transparency, creating trust issues

**Our Solution**: An accessible, ML-powered advisor that:
- ✅ Dynamically prioritizes multiple financial goals
- ✅ Provides transparent, explainable recommendations
- ✅ Uses machine learning for personalized predictions
- ✅ Automatically ensures emergency fund coverage
- ✅ Adapts to user priorities and deadlines

---

## 🎯 Key Features

### ✨ Core Functionality
- **Multi-Goal Planning**: Manage emergency funds, vacations, retirement, house down payments, etc.
- **ML Predictions**: Random Forest Regressor predicts optimal allocations based on 80+ training examples
- **Hybrid Approach**: Combines ML predictions (70%) with rule-based heuristics (30%)
- **Explainable AI**: Template-based explanations for every recommendation
- **Smart Validation**: Comprehensive input validation preventing bad data
- **Auto Emergency Fund**: Automatically adds emergency fund if missing

### 📊 Visualizations
- **Pie Chart**: Shows proportional distribution of monthly savings
- **Bar Chart**: Displays monthly allocation amounts per goal
- **Summary Cards**: Key metrics at a glance
- **Detailed Insights**: AI-powered recommendations for each goal

### 📥 Export & Reporting
- **Download Summary**: Text-based report with all recommendations
- **Future Reference**: Save plans for comparison over time

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Frontend (React)                  │
│  • Modern UI with Tailwind CSS                      │
│  • Charts (Recharts)                                │
│  • Form validation                                  │
└────────────────────┬────────────────────────────────┘
                     │ HTTP/REST
┌────────────────────▼────────────────────────────────┐
│              Backend (Node.js/Express)              │
│  • Authentication (JWT)                             │
│  • Goal management                                  │
│  • Hybrid AI engine                                 │
└────────────┬───────────────────┬────────────────────┘
             │                   │
     ┌───────▼────────┐  ┌──────▼──────────┐
     │  MySQL Database│  │ ML API (Flask)   │
     │  • Users       │  │ • Random Forest  │
     │  • Goals       │  │ • Predictions    │
     └────────────────┘  └──────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- MySQL 8.0+
- Google Colab (for ML training)

### Installation

#### Option 1: Automated Setup (Recommended)
```bash
chmod +x setup.sh
./setup.sh
```

#### Option 2: Manual Setup

**1. Clone & Install Dependencies**
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install

# ML API
pip3 install flask flask-cors scikit-learn joblib numpy
```

**2. Setup Database**
```bash
mysql -u root -p
```
```sql
source backend/migrations/schema.sql
```

**3. Configure Environment**
Create `backend/.env`:
```env
PORT=4000
JWT_SECRET=your_secret_key_here
DB_HOST=localhost
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=ai_finance
ML_API_URL=http://localhost:5000
```

**4. Train ML Model**
- Open Google Colab
- Upload `training_data.csv` (provided in artifacts)
- Run training notebook (provided)
- Download `finance_allocation_model.pkl`
- Place in `backend/` folder

**5. Start Services**

Terminal 1 - ML API:
```bash
cd backend
python3 ml_api.py
```

Terminal 2 - Backend:
```bash
cd backend
npm run dev
```

Terminal 3 - Frontend:
```bash
cd frontend
npm run dev
```

**6. Access Application**
Open browser: `http://localhost:5173`

---

## 📊 ML Model Details

### Training Data
- **Samples**: 80+ synthetic financial scenarios
- **Features**: 10 engineered features per goal
  - Priority (1-10)
  - Target amount
  - Timeline (months)
  - Current savings
  - Derived features (urgency, income ratio, etc.)

### Model Performance
- **Algorithm**: Random Forest Regressor
- **MAE**: ~₹500-800 (Mean Absolute Error)
- **R² Score**: 0.85-0.95 (Excellent fit)
- **Training Time**: ~2-5 minutes on Google Colab

### Feature Engineering
```python
features = [
    priority,              # User-defined importance (1-10)
    target_amount,         # Goal target in ₹
    months_until_target,   # Deadline in months
    current_saved,         # Amount already saved
    remaining_amount,      # target - saved
    progress_ratio,        # saved / target
    urgency_score,         # 3 (< 6mo), 2 (< 12mo), 1 (> 12mo)
    monthly_income,        # User's monthly income
    income_ratio,          # target / income
    monthly_needed         # remaining / months
]
```

---

## 🎨 UI/UX Features

### Implemented
✅ No default sample goals - users start fresh
✅ Comprehensive input validation
✅ Real-time error messaging
✅ Loading states with spinners
✅ Responsive design (mobile-friendly)
✅ Modern gradient design
✅ Interactive charts
✅ Downloadable reports
✅ Empty state illustrations

### Design Principles
- **Clean & Modern**: Gradient cards, smooth transitions
- **User-Friendly**: Clear labels, helpful tooltips
- **Accessible**: Proper contrast, semantic HTML
- **Responsive**: Works on all screen sizes

---

## 📂 Project Structure

```
ai-finance-advisor/
├── backend/
│   ├── ai/
│   │   └── aiEngine.js          # Hybrid ML + Heuristic engine
│   ├── controllers/
│   │   ├── authController.js    # Registration/login
│   │   └── adviceController.js  # Allocation logic
│   ├── routes/
│   │   ├── auth.js              # Auth endpoints
│   │   └── advice.js            # Advice endpoints
│   ├── migrations/
│   │   └── schema.sql           # Database schema
│   ├── finance_allocation_model.pkl  # Trained ML model
│   ├── ml_api.py                # Flask ML service
│   ├── server.js                # Express server
│   ├── db.js                    # MySQL connection
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx        # Login page
│   │   │   ├── Register.jsx     # Registration page
│   │   │   └── Dashboard.jsx    # Main dashboard (ENHANCED)
│   │   ├── App.jsx              # Root component
│   │   ├── main.jsx             # Entry point
│   │   └── styles.css           # Tailwind styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── training/
│   ├── training_data.csv        # ML training dataset
│   └── training_notebook.ipynb  # Google Colab notebook
│
└── docs/
    ├── INTEGRATION_GUIDE.md     # Step-by-step setup
    ├── API.md                   # API documentation
    └── ML_MODEL.md              # ML model details
```

---

## 🔌 API Endpoints

### Authentication
```
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me (protected)
```

### Advice
```
POST /api/advice/allocate (protected)
```

**Request Body:**
```json
{
  "monthlyIncome": 60000,
  "emergencyBufferMonths": 3,
  "goals": [
    {
      "name": "Vacation",
      "priority": 7,
      "targetAmount": 50000,
      "monthsUntilTarget": 12,
      "currentSaved": 5000
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "monthlyIncome": 60000,
  "availableToAllocate": 12000,
  "allocations": [
    {
      "name": "Emergency Fund (Auto-Added)",
      "monthlyAllocation": 7200,
      "targetAmount": 180000,
      "monthsUntilTarget": 6,
      "currentSaved": 0,
      "allocationMethod": "ML + Heuristic"
    },
    {
      "name": "Vacation",
      "monthlyAllocation": 4800,
      "targetAmount": 50000,
      "monthsUntilTarget": 12,
      "currentSaved": 5000,
      "allocationMethod": "ML + Heuristic"
    }
  ],
  "explanations": [
    {
      "goalId": "auto_emergency",
      "goalName": "Emergency Fund (Auto-Added)",
      "explanation": "📊 Goal: \"Emergency Fund (Auto-Added)\" | Priority: 10/10\n🎯 Target: ₹180,000 in 6 months\n💰 Allocated: ₹7200/month (60% of savings budget)\n🤖 This uses ML predictions based on similar users' savings patterns\n⚠️ Emergency boost applied (2x) - Low safety buffer detected\n⏰ HIGH URGENCY: Goal due within 6 months\n✅ On track to reach goal 0 months early!"
    }
  ],
  "insights": {
    "savingsPattern": {
      "avgMonthlySavings": "2500.00",
      "consistency": "50.0%",
      "totalGoals": 2
    },
    "modelUsed": "ML + Heuristic Hybrid",
    "budgetUtilization": "100.0%"
  }
}
```

### ML API
```
GET  /health
POST /predict
POST /predict_batch
GET  /model_info
```

---

## 🧪 Testing

### Test User Journey
1. Register new user
2. Login
3. Enter monthly income: ₹60,000
4. Add goals:
   - Vacation: Priority 7, ₹50,000, 12 months
   - Car: Priority 9, ₹300,000, 24 months
5. Generate AI advice
6. Review allocations and explanations
7. Download summary

### Expected Results
- Emergency fund auto-added
- Higher priority goals get more allocation
- Urgent goals (< 6 months) receive boost
- Total allocation = 20% of income (₹12,000)

---

## 🐛 Troubleshooting

### ML API Not Responding
```bash
# Check if running
curl http://localhost:5000/health

# Restart if needed
cd backend
python3 ml_api.py
