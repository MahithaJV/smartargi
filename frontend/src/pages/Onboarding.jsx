import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Sprout, ArrowRight } from 'lucide-react';

const locationCropMap = {
  "punjab": ["Wheat", "Rice"],
  "haryana": ["Wheat", "Rice"],
  "maharashtra": ["Cotton", "Corn"],
  "gujarat": ["Cotton"],
  "andhra pradesh": ["Rice", "Corn"],
  "telangana": ["Rice", "Cotton"],
  "karnataka": ["Corn", "Cotton", "Rice"],
  "madhya pradesh": ["Wheat", "Corn"],
  "uttar pradesh": ["Wheat", "Rice", "Corn"]
};

const Onboarding = () => {
  const navigate = useNavigate();
  const [location, setLocation] = useState('');
  const [suggestedCrops, setSuggestedCrops] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('');

  const handleLocationBlur = () => {
    if (!location) {
      setSuggestedCrops([]);
      setSelectedCrop('');
      return;
    }
    const locLower = location.toLowerCase();
    
    // Find matching state or use default
    let found = false;
    for (const [state, crops] of Object.entries(locationCropMap)) {
      if (locLower.includes(state)) {
        setSuggestedCrops(crops);
        setSelectedCrop(crops[0]); // default to first
        found = true;
        break;
      }
    }

    if (!found) {
      setSuggestedCrops(["Wheat", "Rice", "Corn", "Cotton"]);
      setSelectedCrop("Wheat");
    }
  };

  const handleProceed = () => {
    if (location && selectedCrop) {
      localStorage.setItem("userLocation", location);
      localStorage.setItem("selectedCrop", selectedCrop);
      // Navigate to dashboard
      navigate("/dashboard");
    } else {
      alert("Please enter a location and select a crop.");
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center' }}>
      <div className="card" style={{ padding: '3rem' }}>
        <h1 style={{ color: 'var(--primary-dark)', marginBottom: '1rem' }}>Welcome to SmartAgri 🌱</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1.2rem' }}>
          Personalize your dashboard by telling us where your farm is located.
        </p>

        <div style={{ textAlign: 'left', marginBottom: '2rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            <MapPin size={20} color="var(--primary-color)" /> Enter Your Location (State/City)
          </label>
          <input 
            type="text" 
            placeholder="e.g. Punjab, Maharashtra"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            onBlur={handleLocationBlur}
            style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', borderRadius: '0.5rem', border: '1px solid var(--border-color)' }}
          />
        </div>

        {suggestedCrops.length > 0 && (
          <div style={{ textAlign: 'left', marginBottom: '2.5rem', animation: 'fadeIn 0.5s ease-in' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
              <Sprout size={20} color="var(--primary-color)" /> Suggested Crops for Your Region
            </label>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {suggestedCrops.map(crop => (
                <div 
                  key={crop}
                  onClick={() => setSelectedCrop(crop)}
                  style={{
                    padding: '1rem 2rem', 
                    borderRadius: '0.5rem', 
                    cursor: 'pointer',
                    border: selectedCrop === crop ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                    backgroundColor: selectedCrop === crop ? '#F0FDF4' : 'white',
                    fontWeight: selectedCrop === crop ? 'bold' : 'normal',
                    color: selectedCrop === crop ? 'var(--primary-dark)' : 'var(--text-primary)'
                  }}
                >
                  {crop}
                </div>
              ))}
            </div>
          </div>
        )}

        <button 
          className="btn" 
          onClick={handleProceed}
          disabled={!location || !selectedCrop}
          style={{ width: '100%', padding: '1rem', fontSize: '1.2rem', justifyContent: 'center', opacity: (!location || !selectedCrop) ? 0.5 : 1 }}
        >
          Go to Dashboard <ArrowRight size={20} />
        </button>
      </div>
    </div>
  );
};

export default Onboarding;
