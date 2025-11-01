import React from 'react';
import { EmergencyProvider } from '../contexts/EmergencyContext';
import EmergencyForm from '../components/EmergencyForm';
import MapComponent from '../components/MapComponent';
import { NotificationToast } from '../components/NotificationModal';
import { useEmergency } from '../contexts/EmergencyContext';
import './ReportPage.css';

const ReportPageContent = () => {
  const { currentLocation, setLocationFromMap } = useEmergency();

  const handleLocationSelect = (lat, lng) => {
    setLocationFromMap(lat, lng);
  };

  return (
    <div className="report-page">
      <div className="report-header">
        <h1>🚨 Emergency Report</h1>
        <p>Report an emergency and your location will be shared with emergency services.</p>
      </div>

      <div className="report-content">
        <div className="form-section">
          <EmergencyForm />
        </div>

        <div className="map-section">
          <h2>Select Location on Map</h2>
          <p className="map-hint">Click on the map to set your location</p>
          <MapComponent
            onLocationSelect={handleLocationSelect}
            selectedLocation={currentLocation}
          />
        </div>
      </div>

      <NotificationToast />
    </div>
  );
};

const ReportPage = () => {
  return (
    <EmergencyProvider>
      <ReportPageContent />
    </EmergencyProvider>
  );
};

export default ReportPage;

