import joblib

# ✅ Load trained model
model = joblib.load("eco_model_advanced.pkl")

def predict_eco_score(pollution, crowd, transport, waste):
    features = [[pollution, crowd, transport, waste]]
    score = model.predict(features)[0]
    return round(score, 2)