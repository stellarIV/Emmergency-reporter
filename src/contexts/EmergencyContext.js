import React, { createContext, useContext, useState } from 'react';
import PropTypes from 'prop-types';

const EmergencyContext = createContext();

export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within EmergencyProvider');
  }
  return context;
};

export const EmergencyProvider = ({ children }) => {
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [reports, setReports] = useState([]);
  const [notification, setNotification] = useState(null);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      return;
    }

    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        };
        setCurrentLocation(location);
      },
      (error) => {
        setLocationError('Unable to retrieve your location. Please select on map.');
        console.error('Geolocation error:', error);
      }
    );
  };

  const setLocationFromMap = (lat, lng) => {
    setCurrentLocation({
      latitude: lat,
      longitude: lng,
      accuracy: null,
    });
    setLocationError(null);
  };

  const showNotification = (message, type = 'success') => {
    if (message === null || message === undefined) {
      setNotification(null);
      return;
    }
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  };

  const addReport = (report) => {
    setReports([...reports, report]);
  };

  const value = {
    currentLocation,
    locationError,
    reports,
    notification,
    getCurrentLocation,
    setLocationFromMap,
    showNotification,
    addReport,
  };

  return (
    <EmergencyContext.Provider value={value}>
      {children}
    </EmergencyContext.Provider>
  );
};

EmergencyProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

