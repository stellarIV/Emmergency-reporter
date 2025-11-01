import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ReportPage from './pages/ReportPage';
import IncidentsPage from './pages/IncidentsPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="app-nav">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
              🚨 NuuR Emergency
            </Link>
            <div className="nav-links">
              <Link to="/">Incidents</Link>
              <Link to="/report">Report Emergency</Link>
            </div>
          </div>
        </nav>
        
        <Routes>
          <Route path="/" element={<IncidentsPage />} />
          <Route path="/report" element={<ReportPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
