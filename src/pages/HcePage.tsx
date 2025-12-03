// clinica-frontend/src/pages/HcePage.tsx
import React, { useState } from "react";
import { FaNotesMedical, FaSearch, FaPlus } from "react-icons/fa";
import Card from "../components/Card";
import { getHistoriaClinica, addEvolucion } from "../api/client";

function HcePage() {
  const [patientId, setPatientId] = useState("");
  const [historia, setHistoria] = useState(null);
  const [evoForm, setEvoForm] = useState({
    fecha: "",
    motivo_consulta: "",
    diagnostico: "",
    indicaciones: ""
  });

  const handleLoad = async () => {
    if (!patientId) return;
    try {
      const data = await getHistoriaClinica(Number(patientId));
      setHistoria(data);
    } catch (err) {
      console.error(err);
      setHistoria(null);
    }
  };

  const handleChange = (field, value) => {
    setEvoForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEvoSubmit = async (e) => {
    e.preventDefault();
    if (!patientId) return;
    try {
      await addEvolucion(Number(patientId), evoForm);
      setEvoForm({
        fecha: "",
        motivo_consulta: "",
        diagnostico: "",
        indicaciones: ""
      });
      await handleLoad();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Card
        title="Historia clínica electrónica"
        icon={<FaNotesMedical />}
        subtitle="Consulta y registro de evoluciones en MongoDB"
      >
        <div className="form-grid">
          <div className="form-field">
            <label>ID de paciente</label>
            <input
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              placeholder="Ej: 1"
            />
          </div>
        </div>
        <div className="form-actions">
          <button className="btn" type="button" onClick={handleLoad}>
            <FaSearch />
            <span>Buscar historia</span>
          </button>
        </div>
      </Card>

      <Card
        title="Nueva evolución"
        icon={<FaPlus />}
        subtitle="Asociada al ID de paciente indicado arriba"
      >
        <form onSubmit={handleEvoSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Fecha</label>
              <input
                type="date"
                value={evoForm.fecha}
                onChange={(e) => handleChange("fecha", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Motivo de consulta</label>
              <input
                value={evoForm.motivo_consulta}
                onChange={(e) =>
                  handleChange("motivo_consulta", e.target.value)
                }
                required
              />
            </div>
            <div className="form-field">
              <label>Diagnóstico</label>
              <textarea
                rows={2}
                value={evoForm.diagnostico}
                onChange={(e) =>
                  handleChange("diagnostico", e.target.value)
                }
                required
              />
            </div>
            <div className="form-field">
              <label>Indicaciones</label>
              <textarea
                rows={2}
                value={evoForm.indicaciones}
                onChange={(e) =>
                  handleChange("indicaciones", e.target.value)
                }
                required
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit">
              <FaPlus />
              <span>Guardar evolución</span>
            </button>
          </div>
        </form>
      </Card>

      <Card
        title="Detalle de historia"
        icon={<FaNotesMedical />}
        subtitle={
          historia
            ? `Paciente: ${historia.patient_id} | Evoluciones: ${
                historia.evoluciones?.length || 0
              }`
            : "No se encontraron datos o aún no buscaste un paciente."
        }
      >
        {historia && historia.evoluciones && historia.evoluciones.length > 0 ? (
          <ul
            style={{
              listStyle: "none",
              fontSize: "0.85rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.6rem"
            }}
          >
            {historia.evoluciones.map((evo, idx) => (
              <li
                key={idx}
                style={{
                  padding: "0.55rem 0.6rem",
                  borderRadius: "0.7rem",
                  background: "#f9fafb",
                  border: "1px solid rgba(209,213,219,0.7)"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "0.25rem"
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{evo.fecha}</span>
                  <span style={{ fontSize: "0.75rem", color: "#6b7280" }}>
                    {evo.creado_por || "sistema"}
                  </span>
                </div>
                <div style={{ marginBottom: "0.2rem" }}>
                  <strong>Motivo:</strong> {evo.motivo_consulta}
                </div>
                <div style={{ marginBottom: "0.2rem" }}>
                  <strong>Diagnóstico:</strong> {evo.diagnostico}
                </div>
                <div>
                  <strong>Indicaciones:</strong> {evo.indicaciones}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div style={{ fontSize: "0.8rem" }}>
            No hay evoluciones cargadas para este paciente.
          </div>
        )}
      </Card>
    </>
  );
}

export default HcePage;