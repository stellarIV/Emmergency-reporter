import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

export const submitEmergencyReport = async (reportData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/emergency`, reportData, {
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error submitting emergency report:', error);
    throw error;
  }
};

export const getEmergencyReports = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/emergency`);
    return response.data;
  } catch (error) {
    console.error('Error fetching emergency reports:', error);
    throw error;
  }
};

