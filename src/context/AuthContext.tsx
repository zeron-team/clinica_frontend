import React, { createContext, useContext, useEffect, useState } from "react";
import { loginRequest } from "../api/client";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("clinica_token"));
  const [userInfo, setUserInfo] = useState(() => {
    const raw = localStorage.getItem("clinica_user");
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const login = async (username, password) => {
    setLoading(true);
    try {
      const data = await loginRequest(username, password);
      setToken(data.access_token);
      // En el token pusimos "role" en el backend, acá podrías decodificarlo si quisieras.
      const info = { username, role: "admin" }; // simplificado; se puede mejorar con JWT decode
      setUserInfo(info);
      localStorage.setItem("clinica_token", data.access_token);
      localStorage.setItem("clinica_user", JSON.stringify(info));
      navigate("/");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUserInfo(null);
    localStorage.removeItem("clinica_token");
    localStorage.removeItem("clinica_user");
    navigate("/login");
  };

  useEffect(() => {
    // Hook para rehacer sesión al refrescar, ya lo hicimos con estado inicial
  }, []);

  return (
    <AuthContext.Provider
      value={{
        token,
        userInfo,
        isAuthenticated: !!token,
        login,
        logout,
        loadingAuth: loading
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}