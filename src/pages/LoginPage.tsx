// clinica-frontend/src/pages/LoginPage.tsx
import React, { useState } from "react";
import { FaHeartbeat, FaLock, FaUser } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const { login, loadingAuth } = useAuth();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("Admin123!");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await login(username, password);
    } catch (err) {
      console.error(err);
      setError("Usuario o contraseña incorrectos");
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card-header">
          <div className="login-card-logo">
            <FaHeartbeat />
          </div>
          <div>
            <div className="login-title">Consultorios Médicos</div>
            <div style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
              Acceso a la plataforma de gestión clínica
            </div>
          </div>
        </div>

        <div className="login-subtitle">
          Iniciá sesión con tus credenciales. Este entorno es para personal
          médico y administrativo autorizado.
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="username">Usuario</label>
            <div className="login-input-wrapper">
              <FaUser style={{ color: "#9ca3af" }} />
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="password">Contraseña</label>
            <div className="login-input-wrapper">
              <FaLock style={{ color: "#9ca3af" }} />
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button className="btn" type="submit" disabled={loadingAuth}>
            {loadingAuth ? "Ingresando..." : "Ingresar"}
          </button>
        </form>

        <div className="login-footer">
          <span>Demo: admin / Admin123!</span>
          <span>© {new Date().getFullYear()} Clínica</span>
        </div>

        {error && <div className="login-error">{error}</div>}
      </div>
    </div>
  );
}

export default LoginPage;