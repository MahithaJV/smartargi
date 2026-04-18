from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pickle
import pandas as pd
from pydantic import BaseModel
import random
import os

app = FastAPI(title="Smart Agriculture API")

# Setup CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins in dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables for models
price_model = None
crop_encoder = None

@app.on_event("startup")
def load_models():
    global price_model, crop_encoder
    import traceback
    try:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        with open(os.path.join(base_dir, "models", "price_model.pkl"), "rb") as f:
            price_model = pickle.load(f)
        with open(os.path.join(base_dir, "models", "crop_encoder.pkl"), "rb") as f:
            crop_encoder = pickle.load(f)
        print("Models loaded successfully.")
    except Exception as e:
        print("Could not load models.")
        traceback.print_exc()

class PredictionRequest(BaseModel):
    crop_name: str
    month: int
    rainfall: float
    temperature: float
    humidity: float

@app.post("/api/predict_price")
def predict_price(request: PredictionRequest):
    if price_model is None or crop_encoder is None:
        return {"error": "Models are not loaded."}
    
    try:
        # Check if crop exists
        if request.crop_name not in crop_encoder.classes_:
            return {"error": f"Crop '{request.crop_name}' not supported."}

        crop_encoded = crop_encoder.transform([request.crop_name])[0]
        
        input_data = pd.DataFrame([{
            'month': request.month,
            'crop_encoded': crop_encoded,
            'rainfall': request.rainfall,
            'temperature': request.temperature,
            'humidity': request.humidity
        }])
        
        prediction = price_model.predict(input_data)[0]
        return {"predicted_price": round(prediction, 2)}
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/detect_disease")
async def detect_disease(file: UploadFile = File(...)):
    # Dummy disease detection logic
    # In a real app, this would route the image through a CNN
    content = await file.read()
    
    # Dummy results
    diseases = ["Healthy", "Leaf Blight", "Rust", "Powdery Mildew"]
    actions = {
        "Healthy": "No action needed. Keep monitoring.",
        "Leaf Blight": "Remove infected leaves and apply fungicide.",
        "Rust": "Apply sulfur-based fungicides immediately.",
        "Powdery Mildew": "Spray with neem oil or appropriate fungicide."
    }
    
    detected = random.choice(diseases)
    confidence = random.uniform(80.0, 99.9)
    
    return {
        "filename": file.filename,
        "disease": detected,
        "confidence": round(confidence, 2),
        "action": actions[detected]
    }

@app.get("/api/dashboard_summary")
def get_dashboard_summary():
    return {
        "weather": {
            "temperature": 32,
            "condition": "Partly Cloudy",
            "humidity": 60
        },
        "alerts": [
            "Heavy rainfall expected in next 48 hours.",
            "Ideal time for sowing wheat."
        ],
        "market": "Stable trends in Rice prices."
    }

@app.get("/api/schemes")
def get_schemes():
    return [
        {"id": 1, "name": "PM KISAN Samman Nidhi", "description": "Provides income support to all landholding farmers' families in the country.", "amount": "₹6,000/year"},
        {"id": 2, "name": "Pradhan Mantri Fasal Bima Yojana", "description": "Crop insurance scheme to provide financial support in case of crop failure.", "amount": "Varies by crop"},
        {"id": 3, "name": "Soil Health Card Scheme", "description": "Provides information to farmers on nutrient status of their soil along with recommendations.", "amount": "Free Assessment"}
    ]
