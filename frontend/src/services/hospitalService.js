import axios from 'axios';
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api/hospitals';
export default { getAll: () => axios.get(API_URL), create: (data) => axios.post(API_URL, data) };
