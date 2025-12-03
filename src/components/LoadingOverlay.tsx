import React from "react";
import { FaSpinner } from "react-icons/fa";

function LoadingOverlay({ text = "Procesando..." }) {
  return (
    <div className="loading-overlay">
      <div className="loading-box">
        <FaSpinner className="spin" />
        <span>{text}</span>
      </div>
    </div>
  );
}

export default LoadingOverlay;