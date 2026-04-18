import React, { useState } from 'react';
import { predictPrice } from '../api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Info } from 'lucide-react';

const PricePrediction = () => {
  const [formData, setFormData] = useState({
    crop_name: 'Wheat',
    month: new Date().getMonth() + 1,
    rainfall: 100,
    temperature: 25,
    humidity: 60
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  
  // Dummy historical data for visualization effect
  const historicalData = [
    { month: 'Jan', price: 2100 },
    { month: 'Feb', price: 2150 },
    { month: 'Mar', price: 2120 },
    { month: 'Apr', price: 2200 },
    { month: 'May', price: 2250 },
    { month: 'Jun', price: 2300 },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value
    });
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await predictPrice(formData);
      setResult(res);
    } catch (err) {
      console.error(err);
      setResult({ error: "Prediction failed. Is backend running?" });
    }
    setLoading(false);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
      <div className="card">
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp color="var(--primary-color)" /> Prediction Parameters
        </h2>
        <form onSubmit={handlePredict}>
          <div className="form-group">
            <label>Crop Type</label>
            <select name="crop_name" value={formData.crop_name} onChange={handleChange}>
              <option value="Wheat">Wheat</option>
              <option value="Rice">Rice</option>
              <option value="Corn">Corn</option>
              <option value="Cotton">Cotton</option>
            </select>
          </div>
          <div className="form-group">
            <label>Target Month (1-12)</label>
            <input type="number" name="month" min="1" max="12" value={formData.month} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Expected Rainfall (mm)</label>
            <input type="number" name="rainfall" value={formData.rainfall} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Expected Temperature (°C)</label>
            <input type="number" name="temperature" value={formData.temperature} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Expected Humidity (%)</label>
            <input type="number" name="humidity" value={formData.humidity} onChange={handleChange} required />
          </div>
          <button type="submit" className="btn" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Analyzing Data...' : 'Forecast Price'}
          </button>
        </form>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="card">
          <h2 style={{ marginBottom: '1rem' }}>Market Price Trend (6 Months)</h2>
          <div style={{ height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historicalData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} domain={['dataMin - 100', 'dataMax + 100']} />
                <Tooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                <Legend />
                <Line type="monotone" dataKey="price" stroke="var(--primary-color)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} name={`Historical Price (₹)`} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {result && !result.error && (
          <div className="card" style={{ backgroundColor: '#E6FFFA', border: '1px solid var(--primary-color)' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-dark)' }}>
              <Info size={20} /> AI Forecast Result
            </h3>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem', marginTop: '1rem' }}>
              <span style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Predicted Price for {formData.crop_name}:</span>
              <span style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>₹{result.predicted_price}</span>
            </div>
            <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
              Based on the specified weather conditions and historical trends.
            </p>
          </div>
        )}

        {result && result.error && (
          <div className="card" style={{ backgroundColor: '#FFF5F5', border: '1px solid var(--error)', color: 'var(--error)' }}>
            Error: {result.error}
          </div>
        )}
      </div>
    </div>
  );
};

export default PricePrediction;
