import api from "../../../lib/api";

// Login user
export const loginUser = async (loginData) => {
  const response = await api.post("/auth/login", loginData);
  return response.data;
};

// Register user
export const registerUser = async (registerData) => {
  const response = await api.post("/auth/register", registerData);
  return response.data;
};