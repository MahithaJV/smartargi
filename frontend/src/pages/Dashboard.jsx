import React, { useState, useEffect } from 'react';
import { getDashboardSummary } from '../api';
import { CloudRain, Thermometer, Droplets, AlertTriangle, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const location = localStorage.getItem("userLocation") || "Unknown Location";
  const crop = localStorage.getItem("selectedCrop") || "Your Crop";

  useEffect(() => {
    getDashboardSummary(location, crop)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching dashboard summary:", err);
        setLoading(false);
      });
  }, [location, crop]);

  if (loading) return <div>Loading dashboard...</div>;
  if (!data) return <div>Error loading data. Backend might be down.</div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ color: 'var(--primary-dark)' }}>Hello! Your farm in {location}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Monitoring insights for <strong>{crop}</strong></p>
      </div>
      <div className="dashboard-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3>Temperature</h3>
              <div className="value">{data.weather.temperature}°C</div>
            </div>
            <Thermometer color="var(--primary-color)" size={24} />
          </div>
          <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>{data.weather.condition}</p>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3>Humidity</h3>
              <div className="value">{data.weather.humidity}%</div>
            </div>
            <Droplets color="var(--primary-color)" size={24} />
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h3>Market Trend</h3>
              <div className="value" style={{ fontSize: '1.25rem' }}>{data.market}</div>
            </div>
            <TrendingUp color="var(--primary-color)" size={24} />
          </div>
        </div>
      </div>

      <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--warning)' }}>
          <AlertTriangle size={20} /> Critical Alerts
        </h3>
        <ul style={{ paddingLeft: '1.5rem', marginTop: '1rem', color: 'var(--text-primary)' }}>
          {data.alerts.map((alert, idx) => (
            <li key={idx} style={{ marginBottom: '0.5rem' }}>{alert}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Dashboard;
