import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/hospitals`;

export const getAllHospitals = async () => {
  const res = await axios.get(API_URL);
  return res.data.data || [];
};

export const getHospitalById = async (uid) => {
  const res = await axios.get(`${API_URL}/${uid}`);
  return res.data.data;
};

export const updateHospital = async (uid, updates) => {
  const res = await axios.put(`${API_URL}/${uid}`, updates);
  return res.data;
};

export default { getAllHospitals, getHospitalById, updateHospital };
