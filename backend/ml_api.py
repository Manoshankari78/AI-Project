"""
Flask ML API for AI Finance Advisor
Serves predictions from the trained Random Forest model
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# Load the trained model
MODEL_PATH = 'finance_allocation_model.pkl'
SCALER_PATH = 'feature_scaler.pkl'

try:
    model = joblib.load(MODEL_PATH)
    print(f"✅ Model loaded successfully from {MODEL_PATH}")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None

# Load scaler if it exists (for Neural Network)
scaler = None
if os.path.exists(SCALER_PATH):
    try:
        scaler = joblib.load(SCALER_PATH)
        print(f"✅ Scaler loaded successfully from {SCALER_PATH}")
    except Exception as e:
        print(f"⚠️ Scaler not loaded: {e}")

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'model_loaded': model is not None,
        'scaler_loaded': scaler is not None
    })

@app.route('/predict', methods=['POST'])
def predict():
    """
    Predict monthly allocation for a financial goal
    
    Expected input format:
    {
        "features": [priority, target_amount, months_until_target, current_saved,
                    remaining_amount, progress_ratio, urgency_score, monthly_income,
                    income_ratio, monthly_needed]
    }
    """
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        data = request.get_json()
        
        if 'features' not in data:
            return jsonify({'error': 'Missing features in request'}), 400
        
        features = np.array(data['features']).reshape(1, -1)
        
        # Validate feature count
        if features.shape[1] != 10:
            return jsonify({'error': f'Expected 10 features, got {features.shape[1]}'}), 400
        
        # Apply scaling if scaler exists
        if scaler is not None:
            features = scaler.transform(features)
        
        # Make prediction
        prediction = model.predict(features)[0]
        prediction = max(0, float(prediction))  # Ensure non-negative
        
        return jsonify({
            'prediction': round(prediction, 2),
            'status': 'success'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/predict_batch', methods=['POST'])
def predict_batch():
    """
    Predict for multiple goals at once
    
    Expected input:
    {
        "goals": [
            {"features": [...]},
            {"features": [...]}
        ]
    }
    """
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    try:
        data = request.get_json()
        
        if 'goals' not in data:
            return jsonify({'error': 'Missing goals in request'}), 400
        
        predictions = []
        
        for goal in data['goals']:
            if 'features' not in goal:
                predictions.append({'error': 'Missing features'})
                continue
            
            features = np.array(goal['features']).reshape(1, -1)
            
            if features.shape[1] != 10:
                predictions.append({'error': f'Invalid feature count'})
                continue
            
            if scaler is not None:
                features = scaler.transform(features)
            
            prediction = model.predict(features)[0]
            predictions.append({
                'prediction': round(max(0, float(prediction)), 2),
                'status': 'success'
            })
        
        return jsonify({
            'predictions': predictions,
            'status': 'success'
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/model_info', methods=['GET'])
def model_info():
    """Get information about the loaded model"""
    if model is None:
        return jsonify({'error': 'Model not loaded'}), 500
    
    info = {
        'model_type': type(model).__name__,
        'features': [
            'priority', 'target_amount', 'months_until_target', 'current_saved',
            'remaining_amount', 'progress_ratio', 'urgency_score', 'monthly_income',
            'income_ratio', 'monthly_needed'
        ],
        'scaler_loaded': scaler is not None
    }
    
    # Add model-specific info
    if hasattr(model, 'n_estimators'):
        info['n_estimators'] = model.n_estimators
    if hasattr(model, 'max_depth'):
        info['max_depth'] = model.max_depth
    if hasattr(model, 'feature_importances_'):
        info['top_features'] = sorted(
            zip(info['features'], model.feature_importances_),
            key=lambda x: x[1],
            reverse=True
        )[:5]
    
    return jsonify(info)

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🚀 AI Finance ML API Server")
    print("="*50)
    print(f"Model: {MODEL_PATH}")
    print(f"Scaler: {SCALER_PATH if scaler else 'Not required'}")
    print("Endpoints:")
    print("  - GET  /health        - Health check")
    print("  - POST /predict       - Single prediction")
    print("  - POST /predict_batch - Batch predictions")
    print("  - GET  /model_info    - Model information")
    print("="*50)
    print("Starting server on http://localhost:5000")
    print("="*50 + "\n")
    
    app.run(host='0.0.0.0', port=5000, debug=True)