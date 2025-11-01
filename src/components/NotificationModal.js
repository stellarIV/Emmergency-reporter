import React from 'react';
import { useEmergency } from '../contexts/EmergencyContext';
import PropTypes from 'prop-types';
import './NotificationModal.css';

const NotificationModal = ({ message, type, onClose }) => {
  if (!message) return null;

  return (
    <div className="notification-overlay" onClick={onClose}>
      <div
        className={`notification-modal notification-${type}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="notification-icon">
          {type === 'success' ? '✓' : '⚠'}
        </div>
        <div className="notification-content">
          <h3>{type === 'success' ? 'Success' : 'Error'}</h3>
          <p>{message}</p>
        </div>
        <button className="notification-close" onClick={onClose}>
          ×
        </button>
      </div>
    </div>
  );
};

NotificationModal.propTypes = {
  message: PropTypes.string,
  type: PropTypes.oneOf(['success', 'error']),
  onClose: PropTypes.func.isRequired,
};

export const NotificationToast = () => {
  const { notification } = useEmergency();
  const [isVisible, setIsVisible] = React.useState(!!notification);

  React.useEffect(() => {
    if (notification) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 5000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [notification]);

  if (!notification || !isVisible) return null;

  return (
    <div className={`toast toast-${notification.type}`}>
      <div className="toast-icon">
        {notification.type === 'success' ? '✓' : '⚠'}
      </div>
      <div className="toast-message">{notification.message}</div>
      <button
        className="toast-close"
        onClick={() => setIsVisible(false)}
      >
        ×
      </button>
    </div>
  );
};

export default NotificationModal;
