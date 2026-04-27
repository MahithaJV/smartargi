import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import { Home, Scan, TrendingUp, BookOpen, AlertCircle, Sun } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import DiseaseDetection from './pages/DiseaseDetection';
import PricePrediction from './pages/PricePrediction';
import GovtSchemes from './pages/GovtSchemes';
import Onboarding from './pages/Onboarding';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <h2>SmartAgri</h2>
      <nav>
        <NavLink to="/dashboard" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <Home size={20} /> Dashboard
        </NavLink>
        <NavLink to="/detect" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <Scan size={20} /> Disease Detection
        </NavLink>
        <NavLink to="/predict" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <TrendingUp size={20} /> Price Prediction
        </NavLink>
        <NavLink to="/schemes" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>
          <BookOpen size={20} /> Govt Schemes
        </NavLink>
      </nav>
    </div>
  );
};

const Header = () => {
  const location = useLocation();
  const titleMap = {
    '/dashboard': 'Overview Dashboard',
    '/detect': 'Crop Disease AI Detection',
    '/predict': 'Market Price Prediction',
    '/schemes': 'Government Schemes & Subsidies',
  };
  return (
    <div className="header">
      <h1>{titleMap[location.pathname] || 'Dashboard'}</h1>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' })}
        </span>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
          F1
        </div>
      </div>
    </div>
  );
};

function MainApp() {
  return (
      <div className="app-container">
        <Sidebar />
        <div className="main-content">
          <Header />
          <div className="page-content">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/detect" element={<DiseaseDetection />} />
              <Route path="/predict" element={<PricePrediction />} />
              <Route path="/schemes" element={<GovtSchemes />} />
            </Routes>
          </div>
        </div>
      </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Onboarding />} />
        <Route path="/*" element={<MainApp />} />
      </Routes>
    </Router>
  );
}

export default App;
