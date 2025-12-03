// clinica-frontend/src/pages/DashboardPage.tsx

import React, { useEffect, useState } from "react";
import {
  FaCalendarCheck,
  FaUserInjured,
  FaUserMd,
  FaFileInvoice
} from "react-icons/fa";
import Card from "../components/Card";
import {
  fetchPatients,
  fetchDoctors,
  fetchAppointments,
  fetchInvoices
} from "../api/client";

function DashboardPage() {
  const [metrics, setMetrics] = useState({
    patients: 0,
    doctors: 0,
    appointmentsToday: 0,
    invoices: 0
  });

  useEffect(() => {
    const load = async () => {
      try {
        const [p, d, a, i] = await Promise.all([
          fetchPatients().catch(() => []),
          fetchDoctors().catch(() => []),
          fetchAppointments().catch(() => []),
          fetchInvoices().catch(() => [])
        ]);

        const today = new Date().toISOString().slice(0, 10);
        const todaysAppointments = a.filter((ap) =>
          (ap.start_datetime || "").startsWith(today)
        );

        setMetrics({
          patients: p.length,
          doctors: d.length,
          appointmentsToday: todaysAppointments.length,
          invoices: i.length
        });
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  return (
    <>
      <div className="card" style={{ marginBottom: "1.1rem" }}>
        <div className="card-header">
          <div>
            <div className="card-title">
              <span>Estado general</span>
            </div>
            <div className="card-subtitle">
              Resumen de actividad clínica y administrativa
            </div>
          </div>
        </div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "0.75rem"
          }}
        >
          <Card
            title="Pacientes activos"
            icon={<FaUserInjured />}
            subtitle="Registros en la base"
          >
            <div style={{ fontSize: "1.9rem", fontWeight: 700 }}>
              {metrics.patients}
            </div>
          </Card>
          <Card
            title="Médicos"
            icon={<FaUserMd />}
            subtitle="Profesionales"
          >
            <div style={{ fontSize: "1.9rem", fontWeight: 700 }}>
              {metrics.doctors}
            </div>
          </Card>
          <Card
            title="Turnos de hoy"
            icon={<FaCalendarCheck />}
            subtitle="Agenda diaria"
          >
            <div style={{ fontSize: "1.9rem", fontWeight: 700 }}>
              {metrics.appointmentsToday}
            </div>
          </Card>
          <Card
            title="Facturas emitidas"
            icon={<FaFileInvoice />}
            subtitle="Total registros"
          >
            <div style={{ fontSize: "1.9rem", fontWeight: 700 }}>
              {metrics.invoices}
            </div>
          </Card>
        </div>
      </div>

      <Card
        title="Indicadores rápidos"
        subtitle="Panel simple para la primera versión; podremos agregar gráficos después"
      >
        <ul
          style={{
            fontSize: "0.85rem",
            lineHeight: 1.7,
            paddingLeft: "1rem"
          }}
        >
          <li>
            Pacientes registrados: <strong>{metrics.patients}</strong>
          </li>
          <li>
            Profesionales activos: <strong>{metrics.doctors}</strong>
          </li>
          <li>
            Turnos agendados para hoy:{" "}
            <strong>{metrics.appointmentsToday}</strong>
          </li>
          <li>
            Facturas registradas: <strong>{metrics.invoices}</strong>
          </li>
        </ul>
      </Card>
    </>
  );
}

export default DashboardPage;