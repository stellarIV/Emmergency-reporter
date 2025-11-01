import React, { useState } from 'react';
import { useEmergency } from '../contexts/EmergencyContext';
import { submitEmergencyReport } from '../services/api';
import PropTypes from 'prop-types';
import './EmergencyForm.css';

const EMERGENCY_TYPES = [
  { value: 'medical', label: 'Medical Emergency' },
  { value: 'fire', label: 'Fire' },
  { value: 'accident', label: 'Accident' },
  { value: 'threat', label: 'Threat' },
  { value: 'theft', label: 'Theft' },
  { value: 'road_close', label: 'Road Close' },
  { value: 'other', label: 'Other Incidents' },
];

const EmergencyForm = ({ onSubmit }) => {
  const {
    currentLocation,
    locationError,
    getCurrentLocation,
    showNotification,
    addReport,
  } = useEmergency();

  const [formData, setFormData] = useState({
    type: '',
    details: '',
    severity: 'low', // Default to low
  });
  const [submitting, setSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.type) {
      showNotification('Please select an emergency type', 'error');
      return;
    }

    if (!currentLocation) {
      showNotification('Please select or detect your location', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const reportData = {
        type: formData.type,
        location: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
          accuracy: currentLocation.accuracy,
        },
        details: formData.details.trim(),
        severity: formData.severity,
      };

      console.log('Submitting report with severity:', formData.severity);
      console.log('Full report data:', reportData);

      const response = await submitEmergencyReport(reportData);

      console.log('Server response:', response);

      if (response.success) {
        console.log('Saved report from server:', response.report);
        console.log('Report severity:', response.report.severity);
        addReport(response.report);
        showNotification('Report received! Emergency services have been notified.', 'success');
        setFormData({ type: '', details: '', severity: 'low' });
        
        if (onSubmit) {
          onSubmit(response.report);
        }
      } else {
        showNotification('Failed to submit report. Please try again.', 'error');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      showNotification(
        error.response?.data?.error || 'Failed to submit report. Please try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="emergency-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="type">
          Emergency Type <span className="required">*</span>
        </label>
        <select
          id="type"
          name="type"
          value={formData.type}
          onChange={handleInputChange}
          required
          className="form-select"
        >
          <option value="">Select emergency type...</option>
          {EMERGENCY_TYPES.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="details">Additional Details</label>
        <textarea
          id="details"
          name="details"
          value={formData.details}
          onChange={handleInputChange}
          rows={4}
          placeholder="Provide any additional information about the emergency..."
          className="form-textarea"
        />
      </div>

      <div className="form-group">
        <label htmlFor="severity">
          Severity <span className="required">*</span>
        </label>
        <select
          id="severity"
          name="severity"
          value={formData.severity}
          onChange={handleInputChange}
          required
          className="form-select"
        >
          <option value="low">Low (Expires in 6 hours)</option>
          <option value="medium">Medium (Expires in 12 hours)</option>
          <option value="high">High (Expires in 24 hours)</option>
        </select>
        <p className="severity-hint">
          {formData.severity === 'low' && '⏰ Low priority incidents expire in 6 hours'}
          {formData.severity === 'medium' && '⏰ Medium priority incidents expire in 12 hours'}
          {formData.severity === 'high' && '⏰ High priority incidents expire in 24 hours'}
        </p>
      </div>

      <div className="form-group">
        <label>Location</label>
        <div className="location-controls">
          <button
            type="button"
            onClick={getCurrentLocation}
            className="btn btn-secondary"
          >
            📍 Auto-detect Location
          </button>
          {locationError && (
            <p className="location-error">{locationError}</p>
          )}
          {currentLocation && (
            <p className="location-success">
              ✓ Location: {currentLocation.latitude.toFixed(6)},{' '}
              {currentLocation.longitude.toFixed(6)}
            </p>
          )}
        </div>
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={submitting || !formData.type || !currentLocation}
      >
        {submitting ? 'Submitting...' : 'Submit Emergency Report'}
      </button>
    </form>
  );
};

EmergencyForm.propTypes = {
  onSubmit: PropTypes.func,
};

export default EmergencyForm;

