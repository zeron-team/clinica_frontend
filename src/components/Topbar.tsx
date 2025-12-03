import React from "react";
import { FaUserCircle } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

const Topbar: React.FC = () => {
  const { user, logout } = useAuth();
  return (
    <header className="topbar">
      <div className="topbar-title">Gestión de Consultorios</div>
      <div className="topbar-user">
        <FaUserCircle />
        <span>{user?.username ?? "Invitado"}</span>
        {user && (
          <button onClick={logout} className="logout-btn">
            Salir
          </button>
        )}
      </div>
    </header>
  );
};

export default Topbar;