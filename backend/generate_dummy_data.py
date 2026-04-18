import pandas as pd
import numpy as np
import random
import os

# Create dummy data directory
os.makedirs("data", exist_ok=True)

def generate_price_data():
    np.random.seed(42)
    random.seed(42)
    
    crops = ['Wheat', 'Rice', 'Corn', 'Cotton']
    data = []
    
    # Generate 12 months of fake historical data for each crop
    for crop in crops:
        base_price = random.randint(1500, 3000)
        for month in range(1, 13):
            # simulate price changes (-5% to +5%)
            price_change = random.uniform(-0.05, 0.05)
            base_price = base_price * (1 + price_change)
            
            # features: rainfall(mm), temperature(C), humidity(%)
            rainfall = random.uniform(50, 200)
            temperature = random.uniform(20, 35)
            humidity = random.uniform(40, 80)
            
            data.append({
                'month': month,
                'crop': crop,
                'rainfall': rainfall,
                'temperature': temperature,
                'humidity': humidity,
                'price': base_price
            })
            
    df = pd.DataFrame(data)
    df.to_csv("data/crop_prices.csv", index=False)
    print("Generated data/crop_prices.csv")

if __name__ == "__main__":
    generate_price_data()
