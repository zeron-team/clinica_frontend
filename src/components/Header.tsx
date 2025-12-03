import React from "react";
import { FaBell, FaPowerOff, FaShieldAlt } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function pathToTitle(path) {
  switch (path) {
    case "/":
      return "Dashboard";
    case "/patients":
      return "Pacientes";
    case "/doctors":
      return "Médicos";
    case "/appointments":
      return "Turnos";
    case "/billing":
      return "Facturación";
    case "/hce":
      return "Historia clínica";
    default:
      return "Panel";
  }
}

function pathToSubtitle(path) {
  switch (path) {
    case "/":
      return "Visión general de la clínica y actividad del día";
    case "/patients":
      return "Administración de fichas de pacientes";
    case "/doctors":
      return "Gestión de profesionales y especialidades";
    case "/appointments":
      return "Agenda de turnos y estados";
    case "/billing":
      return "Prestaciones, facturas y pagos";
    case "/hce":
      return "Historia clínica electrónica de los pacientes";
    default:
      return "";
  }
}

function Header({ path }) {
  const { userInfo, logout } = useAuth();

  return (
    <header className="app-header">
      <div className="app-header-left">
        <div>
          <div className="app-header-title">{pathToTitle(path)}</div>
          <div className="app-header-subtitle">{pathToSubtitle(path)}</div>
        </div>
      </div>

      <div className="app-header-right">
        <div className="app-header-badge">
          <FaShieldAlt />
          <span>Entorno seguro</span>
        </div>

        <button type="button" className="btn-outline" style={{ padding: "0.4rem 0.6rem" }}>
          <FaBell />
        </button>

        <div className="app-header-user">
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 999,
              background:
                "radial-gradient(circle at 30% 20%, #bfdbfe, #1d4ed8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.78rem",
              color: "#0b1120"
            }}
          >
            {userInfo?.username
              ? userInfo.username.slice(0, 2).toUpperCase()
              : "US"}
          </div>
          <button
            type="button"
            className="btn-outline"
            onClick={logout}
            style={{ padding: "0.4rem 0.7rem" }}
          >
            <FaPowerOff />
            <span>Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;