// src/components/Footer.tsx
import React from "react";
import { FaHeart } from "react-icons/fa";
import "./Footer.css";

const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="app-footer">
      {/* Bloque izquierdo: copyright + tagline */}
      <div className="app-footer-left">
        <span className="app-footer-copy">
          © {year}
        </span>

        <span className="app-footer-separator">•</span>

        <span className="app-footer-tagline">
          Plataforma inteligente de gestión de consultorios
        </span>
      </div>

      {/* Bloque derecho: powered by */}
      <div className="app-footer-right">
        <span className="app-footer-powered">Powered by</span>
        <span className="app-footer-brand">
          Zrn
          <FaHeart className="app-footer-heart" />
          Health Suite
        </span>
      </div>
    </footer>
  );
};

export default Footer;