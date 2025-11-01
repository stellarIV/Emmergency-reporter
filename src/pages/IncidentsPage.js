import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { getEmergencyReports } from '../services/api';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './IncidentsPage.css';

// Fix for default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

const EMERGENCY_TYPE_COLORS = {
  medical: '#e74c3c',
  fire: '#e67e22',
  accident: '#f39c12',
  threat: '#8e44ad',
  theft: '#34495e',
  road_close: '#16a085',
  other: '#95a5a6',
};

const IncidentsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [mapCenter, setMapCenter] = useState([11.5948, 37.3907]); // Bahir Dar, Ethiopia

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getEmergencyReports();
      if (response.success) {
        setReports(response.reports || []);
        
        // Center map on first report if available
        if (response.reports && response.reports.length > 0) {
          const firstReport = response.reports[0];
          setMapCenter([firstReport.latitude, firstReport.longitude]);
        }
      }
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Failed to load incidents. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTypeLabel = (type) => {
    const typeLabels = {
      medical: 'Medical Emergency',
      fire: 'Fire',
      accident: 'Accident',
      threat: 'Threat',
      theft: 'Theft',
      road_close: 'Road Close',
      other: 'Other Incidents',
    };
    return typeLabels[type] || type;
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'received':
        return 'status-received';
      case 'resolved':
        return 'status-resolved';
      case 'pending':
        return 'status-pending';
      default:
        return 'status-received';
    }
  };

  const isExpired = (expiresAt) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const getTimeRemaining = (expiresAt) => {
    if (!expiresAt) return null;
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires - now;
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  return (
    <div className="incidents-page">
      <div className="page-header">
        <h1>📋 Emergency Incidents</h1>
        <p>View all reported emergencies and their locations</p>
        <button onClick={fetchReports} className="btn-refresh">
          🔄 Refresh
        </button>
      </div>

      {loading && (
        <div className="loading-state">
          <p>Loading incidents...</p>
        </div>
      )}

      {error && (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchReports} className="btn-retry">
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="incidents-content">
          <div className="reports-list-section">
            <h2>All Incidents ({reports.length})</h2>
            {reports.length === 0 ? (
              <div className="empty-state">
                <p>No incidents reported yet.</p>
                <p>Be the first to report an emergency!</p>
              </div>
            ) : (
              <div className="reports-list">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className={`report-card ${selectedReport?.id === report.id ? 'selected' : ''}`}
                    onClick={() => setSelectedReport(report)}
                  >
                    <div className="report-header">
                      <span className={`type-badge type-${report.type}`}>
                        {formatTypeLabel(report.type)}
                      </span>
                      <span className={`status-badge ${getStatusBadgeClass(report.status)}`}>
                        {report.status || 'received'}
                      </span>
                    </div>
                    <div className="report-info">
                      <p className="report-time">{formatDate(report.created_at)}</p>
                      {report.expires_at && (
                        <p className={`report-expiry ${isExpired(report.expires_at) ? 'expired' : ''}`}>
                          {isExpired(report.expires_at) ? '⏰ Expired' : `⏰ ${getTimeRemaining(report.expires_at)}`}
                        </p>
                      )}
                      <p className="report-location">
                        📍 {report.latitude.toFixed(6)}, {report.longitude.toFixed(6)}
                      </p>
                      {report.details && (
                        <p className="report-details">{report.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="map-section">
            <h2>Incident Locations</h2>
            <div className="map-container">
              <MapContainer
                center={mapCenter}
                zoom={reports.length > 0 ? 12 : 10}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                {reports.map((report) => (
                  <Marker
                    key={report.id}
                    position={[report.latitude, report.longitude]}
                    eventHandlers={{
                      click: () => setSelectedReport(report),
                    }}
                  >
                    <Popup>
                      <div className="marker-popup">
                        <h3>{formatTypeLabel(report.type)}</h3>
                        <p><strong>Status:</strong> {report.status || 'received'}</p>
                        <p><strong>Time:</strong> {formatDate(report.created_at)}</p>
                        {report.expires_at && (
                          <p><strong>Expires:</strong> {isExpired(report.expires_at) ? 'Expired' : getTimeRemaining(report.expires_at)}</p>
                        )}
                        {report.details && (
                          <p><strong>Details:</strong> {report.details}</p>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
            {selectedReport && (
              <div className="selected-report-info">
                <h3>Selected Incident</h3>
                <p><strong>Type:</strong> {formatTypeLabel(selectedReport.type)}</p>
                <p><strong>Status:</strong> {selectedReport.status || 'received'}</p>
                <p><strong>Location:</strong> {selectedReport.latitude.toFixed(6)}, {selectedReport.longitude.toFixed(6)}</p>
                <p><strong>Reported:</strong> {formatDate(selectedReport.created_at)}</p>
                {selectedReport.expires_at && (
                  <p><strong>Expires:</strong> {isExpired(selectedReport.expires_at) ? 'Expired' : getTimeRemaining(selectedReport.expires_at)}</p>
                )}
                {selectedReport.details && (
                  <p><strong>Details:</strong> {selectedReport.details}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentsPage;

