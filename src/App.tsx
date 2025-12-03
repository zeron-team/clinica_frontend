// clinica-frontend/src/App.tsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import PatientsPage from "./pages/PatientsPage";
import DoctorsPage from "./pages/DoctorsPage";
import AppointmentsPage from "./pages/AppointmentsPage";
import BillingPage from "./pages/BillingPage";
import HcePage from "./pages/HcePage";
import UsersPage from "./pages/UsersPage";
import ConsultoriosPage from "./pages/ConsultoriosPage";
import SuppliesPage from "./pages/SuppliesPage";
import ProtectedRoute from "./components/ProtectedRoute";
import DoctorLicensesPage from "./pages/DoctorLicensesPage";
import Layout from "./components/Layout";
import SuperAdminLanding from "./pages/SuperAdminLanding";
import ClinicsPage from "./pages/ClinicsPage";


function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          {/* 👇 nueva ruta: Superadmin gestión de clínicas */}
          <Route path="/clinics" element={<ClinicsPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/billing" element={<BillingPage />} />
          <Route path="/hce" element={<HcePage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/consultorios" element={<ConsultoriosPage />} />
          <Route path="/supplies" element={<SuppliesPage />} />
          <Route path="/doctor-licenses" element={<DoctorLicensesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/superadmin" element={<SuperAdminLanding />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;