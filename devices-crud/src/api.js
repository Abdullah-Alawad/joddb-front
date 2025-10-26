import axios from "axios";

const API_URL = "https://joddb-db.onrender.com/api/devices";

export const getDevices = () => axios.get(API_URL);
export const getDevice = (id) => axios.get(`${API_URL}/${id}`);
export const addDevice = (device) => axios.post(API_URL, device);
export const updateDevice = (id, device) => axios.put(`${API_URL}/${id}`, device);
export const deleteDevice = (id) => axios.delete(`${API_URL}/${id}`);