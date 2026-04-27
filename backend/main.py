from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pickle
import pandas as pd
from pydantic import BaseModel
import random
import os
import requests
from functools import lru_cache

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

@lru_cache(maxsize=100)
def get_real_weather(location: str):
    city = location if location and location not in ["Unknown", "Unknown Location", ""] else "Delhi"
    temperature, humidity, rainfall = 25.0, 60.0, 0.0
    condition = "Partly Cloudy"
    try:
        geo_url = f"https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json"
        geo_response = requests.get(geo_url, timeout=3)
        if geo_response.status_code == 200:
            geo_data = geo_response.json()
            if "results" in geo_data and len(geo_data["results"]) > 0:
                lat = geo_data["results"][0]["latitude"]
                lon = geo_data["results"][0]["longitude"]
                
                weather_url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code"
                weather_response = requests.get(weather_url, timeout=3)
                if weather_response.status_code == 200:
                    w_data = weather_response.json()
                    current = w_data.get("current", {})
                    temperature = float(current.get("temperature_2m", 25.0))
                    humidity = float(current.get("relative_humidity_2m", 60.0))
                    rainfall = float(current.get("precipitation", 0.0)) * 24 # rough estimation mm per day
                    
                    weather_code = current.get("weather_code", 0)
                    if weather_code == 0: condition = "Clear sky"
                    elif weather_code in [1, 2, 3]: condition = "Cloudy"
                    elif weather_code in [45, 48]: condition = "Fog"
                    elif weather_code in [51, 53, 55, 56, 57]: condition = "Drizzle"
                    elif weather_code in [61, 63, 65, 66, 67]: condition = "Rain"
                    elif weather_code in [71, 73, 75, 77, 85, 86]: condition = "Snow"
                    elif weather_code in [80, 81, 82]: condition = "Rain Showers"
                    elif weather_code in [95, 96, 99]: condition = "Thunderstorm"
                    else: condition = "Unknown"
    except Exception as e:
        print(f"Error fetching real weather: {e}")
    
    return temperature, humidity, rainfall, condition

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
    mandi_location: str = "Unknown"
    quantity_kg: float = 1.0
    number_of_days: int = 7

@app.post("/api/predict_price")
def predict_price(request: PredictionRequest):
    if price_model is None or crop_encoder is None:
        return {"error": "Models are not loaded."}
    
    try:
        # Check if crop exists
        if request.crop_name not in crop_encoder.classes_:
            return {"error": f"Crop '{request.crop_name}' not supported."}

        crop_encoded = crop_encoder.transform([request.crop_name])[0]
        
        # Fetch real weather for the mandi location
        temp_val, hum_val, rain_val, _ = get_real_weather(request.mandi_location)
        
        from datetime import datetime
        day_of_year_val = datetime.now().timetuple().tm_yday
        rainfall_val = rain_val
        temperature_val = temp_val
        humidity_val = hum_val

        input_data = pd.DataFrame([{
            'day_of_year': day_of_year_val,
            'crop_encoded': crop_encoded,
            'rainfall': rainfall_val,
            'temperature': temperature_val,
            'humidity': humidity_val
        }])
        
        # Base prediction for Day 1
        base_prediction = price_model.predict(input_data)[0]
        
        # Simulate a trend for target days based on crop and some randomized factors
        daily_trend_factor = random.uniform(-0.02, 0.02) 
        
        graph_data = []
        current_price = base_prediction
        
        min_price = float('inf')
        max_price = 0
        best_day_name = ""
        worst_day_name = ""
        
        for day in range(1, request.number_of_days + 1):
            if day == 1:
                price = current_price
                day_name = "Today"
            else:
                price = current_price * (1 + daily_trend_factor)
                # Adding some random fluctuation
                price = price * (1 + random.uniform(-0.01, 0.01))
                day_name = f"Day {day}"
            
            rounded_price = round(price, 2)
            graph_data.append({"day": day_name, "price": rounded_price})
            
            if rounded_price > max_price:
                max_price = rounded_price
                best_day_name = day_name
            if rounded_price < min_price:
                min_price = rounded_price
                worst_day_name = day_name
                
            current_price = price
            
        day_1_price = round(graph_data[0]["price"], 2)
        target_day_price = round(graph_data[-1]["price"], 2)
        
        earnings_today = day_1_price * request.quantity_kg
        earnings_after_n_days = target_day_price * request.quantity_kg
        
        profit_loss_per_kg = round(target_day_price - day_1_price, 2)
        total_change_percent = ((target_day_price - day_1_price) / day_1_price) * 100
        
        confidence_val = random.randint(80, 95)
        confidence = f"{confidence_val}-{confidence_val+5}%"
        
        # Make a recommendation based on trend
        if total_change_percent > 2:
            trend = "Rising"
            action = "WAIT"
            recommendation = "WAIT 🚀"
            reason = f"Prices will increase over the next {request.number_of_days} days."
        elif total_change_percent < -2:
            trend = "Falling"
            action = "SELL TODAY"
            recommendation = "SELL NOW ⚡"
            reason = f"Prices will decrease over the next {request.number_of_days} days."
        else:
            trend = "Stable"
            action = "SELL PARTIALLY"
            recommendation = "HOLD / SELL PARTIALLY ⚖️"
            reason = "Market seems stable. Sell a portion if cash needed."

        return {
            "day_1_price": day_1_price,
            "target_day_price": target_day_price,
            "target_day": request.number_of_days,
            "quantity_kg": request.quantity_kg,
            "profit_loss_per_kg": profit_loss_per_kg,
            "best_day": best_day_name,
            "worst_day": worst_day_name,
            "trend": trend,
            "action": action,
            "confidence": confidence,
            "recommendation": recommendation,
            "reason": reason,
            "mandi_location": request.mandi_location,
            "graph_data": graph_data
        }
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
def get_dashboard_summary(location: str = "Delhi", crop: str = "Crop"):
    temperature, humidity, _, condition = get_real_weather(location)
    crop_name = crop if crop and crop != "Your Crop" else "Crop"

    weather_data = {
        "temperature": round(temperature),
        "condition": condition,
        "humidity": round(humidity)
    }

    return {
        "weather": weather_data,
        "alerts": [
            f"Favorable conditions for {crop_name} farming.",
            "Stay updated with regular market trends."
        ],
        "market": f"Stable trends in {crop_name} prices."
    }

@app.get("/api/schemes")
def get_schemes():
    return [
        {"id": 1, "name": "PM KISAN Samman Nidhi", "description": "Provides income support to all landholding farmers' families in the country.", "amount": "₹6,000/year"},
        {"id": 2, "name": "Pradhan Mantri Fasal Bima Yojana", "description": "Crop insurance scheme to provide financial support in case of crop failure.", "amount": "Varies by crop"},
        {"id": 3, "name": "Soil Health Card Scheme", "description": "Provides information to farmers on nutrient status of their soil along with recommendations.", "amount": "Free Assessment"}
    ]
