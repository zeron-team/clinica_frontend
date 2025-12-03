// src/components/Sidebar.tsx

import React from "react";
import { NavLink } from "react-router-dom";
import {
  FaHeartbeat,
  FaCalendarAlt,
  FaUserInjured,
  FaUserMd,
  FaFileInvoiceDollar,
  FaNotesMedical,
  FaTachometerAlt,
  FaUserShield,
  FaClinicMedical,
  FaPills,
  FaCalendarCheck, // 👈 Icono para Licencias
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { userInfo } = useAuth();

  // Debug opcional (podés quitarlo luego)
  // console.log("Sidebar userInfo =>", userInfo);

  const role = (userInfo?.role || "").toLowerCase();

  // Intentamos detectar el superadmin usando varias formas posibles
  const rawIsSuper =
    (userInfo as any)?.is_superuser ??
    (userInfo as any)?.isSuperuser ??
    (userInfo as any)?.is_super_user ??
    (userInfo as any)?.superuser ??
    (userInfo as any)?.is_super_admin ??
    (userInfo as any)?.isSuperAdmin;

  let isSuperAdmin = false;

  if (rawIsSuper === true || rawIsSuper === "true") {
    isSuperAdmin = true;
  } else if (rawIsSuper === 1 || rawIsSuper === "1") {
    isSuperAdmin = true;
  }

  // Fallback adicional: usuario "admin" con rol "admin"
  // (por tu tabla actual: username=admin, role=admin, is_superuser=1)
  if (!isSuperAdmin && role === "admin" && userInfo?.username === "admin") {
    isSuperAdmin = true;
  }

  const isAdmin = role === "admin";

  return (
    <aside className="app-sidebar">
      <div className="app-sidebar-header">
        <div className="app-sidebar-logo">
          <FaHeartbeat />
        </div>
        <div className="app-sidebar-title">
          <span>Clínica</span>
          <span>Consultorios</span>
        </div>
      </div>

      <nav className="app-sidebar-nav">
        <div>
          <div className="app-sidebar-section-title">Panel</div>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaTachometerAlt />
            </span>
            <span>Dashboard</span>
          </NavLink>
        </div>

        <div>
          <div className="app-sidebar-section-title">Gestión clínica</div>

          <NavLink
            to="/patients"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaUserInjured />
            </span>
            <span>Pacientes</span>
          </NavLink>

          <NavLink
            to="/doctors"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaUserMd />
            </span>
            <span>Médicos</span>
          </NavLink>

          {/* 👇 Opción: Licencias médicas */}
          <NavLink
            to="/doctor-licenses"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaCalendarCheck />
            </span>
            <span>Licencias médicas</span>
          </NavLink>

          <NavLink
            to="/consultorios"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaClinicMedical />
            </span>
            <span>Consultorios</span>
          </NavLink>

          <NavLink
            to="/appointments"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaCalendarAlt />
            </span>
            <span>Turnos</span>
          </NavLink>

          <NavLink
            to="/hce"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaNotesMedical />
            </span>
            <span>Historia clínica</span>
          </NavLink>
        </div>

        <div>
          <div className="app-sidebar-section-title">Administración</div>

          {/* 👇 Gestión de Clínicas: SOLO SUPERADMIN */}
          {isSuperAdmin && (
            <NavLink
              to="/clinics"
              className={({ isActive }) =>
                "app-sidebar-link" + (isActive ? " active" : "")
              }
            >
              <span className="app-sidebar-link-icon">
                <FaClinicMedical />
              </span>
              <span>Clínicas</span>
            </NavLink>
          )}

          <NavLink
            to="/billing"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaFileInvoiceDollar />
            </span>
            <span>Facturación</span>
          </NavLink>

          <NavLink
            to="/supplies"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaPills />
            </span>
            <span>Insumos médicos</span>
          </NavLink>

          <NavLink
            to="/users"
            className={({ isActive }) =>
              "app-sidebar-link" + (isActive ? " active" : "")
            }
          >
            <span className="app-sidebar-link-icon">
              <FaUserShield />
            </span>
            <span>Usuarios</span>
          </NavLink>
        </div>
      </nav>

      <div className="app-sidebar-footer">
        <div className="app-sidebar-footer-user">
          <div className="app-sidebar-footer-avatar">
            {userInfo?.username
              ? userInfo.username.slice(0, 2).toUpperCase()
              : "US"}
          </div>
          <div>
            <div style={{ fontSize: "0.82rem", fontWeight: 500 }}>
              {userInfo?.username || "Usuario"}
            </div>
            <div style={{ fontSize: "0.72rem", opacity: 0.8 }}>
              {userInfo?.role || "Rol no definido"}
            </div>
          </div>
        </div>
        <div align="center" style={{ fontSize: "0.9rem", opacity: 0.7 }}>
          ZRN <FaHeartbeat /> Health
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;