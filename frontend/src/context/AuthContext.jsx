import { createContext, useContext, useState } from "react";
import { loginUser } from "../modules/auth/services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("token")
  );

  // Login
  const login = async (credentials) => {

    const response = await loginUser(credentials);

    // Save JWT token
    localStorage.setItem("token", response.token);
    setToken(response.token);

    // Save user details
    const userData = {
      id: response.id,
      firstName: response.firstName,
      lastName: response.lastName,
      username: response.username,
      email: response.email,
      role: response.role,
    };

    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);

    return response;
  };

  // Logout
  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  return useContext(AuthContext);
};