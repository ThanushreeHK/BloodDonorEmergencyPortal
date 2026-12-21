import axios from 'axios';

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/api/inventory`;

export const getAllInventories = async () => {
  const res = await axios.get(API_URL);
  return res.data.data || [];
};

export const getInventory = async (hospitalId) => {
  const res = await axios.get(`${API_URL}/${hospitalId}`);
  return res.data.data;
};

export const updateInventory = async (hospitalId, inventory) => {
  const res = await axios.put(`${API_URL}/${hospitalId}`, inventory);
  return res.data;
};

export const adjustInventory = async (hospitalId, bloodGroup, delta) => {
  const res = await axios.post(`${API_URL}/${hospitalId}/adjust`, { bloodGroup, delta });
  return res.data;
};

export default { getAllInventories, getInventory, updateInventory, adjustInventory };
