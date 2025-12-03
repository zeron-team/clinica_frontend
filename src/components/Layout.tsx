// src/components/Layout.tsx
import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

import "./Layout.css";

const Layout: React.FC = () => {
  return (
    <div className="app-shell">
      {/* Sidebar fijo a la izquierda */}
      <Sidebar />

      {/* Columna derecha: header + contenido + footer */}
      <div className="app-shell-main">
        <Header />

        <main className="app-shell-content">
          {/* Contenedor interno con margen/padding */}
          <div className="app-shell-inner">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Layout;