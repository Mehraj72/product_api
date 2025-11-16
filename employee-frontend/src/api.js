// api.js
import axios from "axios";

const API_URL = "http://localhost:9000/api/employees";

// Create axios instance with default config
const api = axios.create({
  baseURL: "http://localhost:9000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const errorMessage = error.response?.data?.message || error.message;
    return Promise.reject(new Error(errorMessage));
  }
);

// Fetch all employees
export const getEmployees = async () => {
  try {
    const response = await api.get("/employees");
    return Array.isArray(response) ? response : [];
  } catch (error) {
    console.error("Error fetching employees:", error);
    throw error;
  }
};

// Fetch single employee by ID
export const getEmployee = async (id) => {
  try {
    const response = await axios.get(`${API_URL}/${id}`);
    console.log('API Response for getEmployee:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error in getEmployee API call:', error);
    throw error;
  }
};

// Create new employee
export const createEmployee = async (employeeData) => {
  try {
    const response = await api.post("/employees", employeeData);
    return response;
  } catch (error) {
    console.error("Error creating employee:", error);
    throw error;
  }
};

// Update employee
export const updateEmployee = async (id, employeeData) => {
  try {
    return await api.put(`/employees/${id}`, employeeData);
  } catch (error) {
    console.error(`Error updating employee ${id}:`, error);
    throw error;
  }
};

// Delete employee
export const deleteEmployee = async (id) => {
  try {
    return await api.delete(`/employees/${id}`);
  } catch (error) {
    console.error(`Error deleting employee ${id}:`, error);
    throw error;
  }
};

export default {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee,
};