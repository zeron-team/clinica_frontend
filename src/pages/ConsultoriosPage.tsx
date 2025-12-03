// clinica-frontend/src/pages/ConsultoriosPage.tsx
import React, { useEffect, useState } from "react";
import { FaClinicMedical, FaPlus, FaTools, FaTrash } from "react-icons/fa";
import Card from "../components/Card";
import {
  fetchConsultorios,
  createConsultorio,
  updateConsultorio,
  deleteConsultorio,
  fetchConsultorioEquipment,
  createConsultorioEquipment,
  updateConsultorioEquipment,
  deleteConsultorioEquipment,
} from "../api/client";

function ConsultoriosPage() {
  const [consultorios, setConsultorios] = useState<any[]>([]);
  const [selectedConsultorioId, setSelectedConsultorioId] = useState<
    number | null
  >(null);
  const [equipment, setEquipment] = useState<any[]>([]);

  const [consultorioForm, setConsultorioForm] = useState({
    id: null as number | null,
    name: "",
    consultorio_type: "",
    floor: "",
    building: "",
    description: "",
  });

  const [equipmentForm, setEquipmentForm] = useState({
    id: null as number | null,
    name: "",
    equipment_type: "",
    quantity: 1,
    description: "",
  });

  const loadConsultorios = async () => {
    try {
      const data = await fetchConsultorios();
      setConsultorios(data);
    } catch (err) {
      console.error(err);
    }
  };

  const loadEquipment = async (consultorioId: number) => {
    try {
      const data = await fetchConsultorioEquipment(consultorioId);
      setEquipment(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadConsultorios();
  }, []);

  // Cuando cambia el consultorio seleccionado, cargar equipamiento
  useEffect(() => {
    if (selectedConsultorioId) {
      loadEquipment(selectedConsultorioId);
    } else {
      setEquipment([]);
    }
  }, [selectedConsultorioId]);

  // ----------------------
  // Handlers consultorio
  // ----------------------
  const handleConsultorioChange = (field: string, value: any) => {
    setConsultorioForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleConsultorioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consultorioForm.name || !consultorioForm.consultorio_type) return;

    const payload = {
      name: consultorioForm.name,
      consultorio_type: consultorioForm.consultorio_type,
      floor: consultorioForm.floor || null,
      building: consultorioForm.building || null,
      description: consultorioForm.description || null,
    };

    try {
      if (consultorioForm.id) {
        await updateConsultorio(consultorioForm.id, payload);
      } else {
        await createConsultorio(payload);
      }

      setConsultorioForm({
        id: null,
        name: "",
        consultorio_type: "",
        floor: "",
        building: "",
        description: "",
      });

      await loadConsultorios();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditConsultorio = (c: any) => {
    setConsultorioForm({
      id: c.id,
      name: c.name || "",
      consultorio_type: c.consultorio_type || "",
      floor: c.floor || "",
      building: c.building || "",
      description: c.description || "",
    });
  };

  const handleDeleteConsultorio = async (id: number) => {
    if (!window.confirm("¿Eliminar consultorio?")) return;
    try {
      await deleteConsultorio(id);
      if (selectedConsultorioId === id) {
        setSelectedConsultorioId(null);
        setEquipment([]);
      }
      await loadConsultorios();
    } catch (err) {
      console.error(err);
    }
  };

  // ----------------------
  // Handlers equipamiento
  // ----------------------
  const handleEquipmentChange = (field: string, value: any) => {
    setEquipmentForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleEquipmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConsultorioId) {
      alert("Seleccioná un consultorio primero.");
      return;
    }
    if (!equipmentForm.name) return;

    const payload = {
      name: equipmentForm.name,
      equipment_type: equipmentForm.equipment_type || null,
      quantity: Number(equipmentForm.quantity) || 1,
      description: equipmentForm.description || null,
    };

    try {
      if (equipmentForm.id) {
        await updateConsultorioEquipment(
          selectedConsultorioId,
          equipmentForm.id,
          payload
        );
      } else {
        await createConsultorioEquipment(selectedConsultorioId, payload);
      }

      setEquipmentForm({
        id: null,
        name: "",
        equipment_type: "",
        quantity: 1,
        description: "",
      });

      await loadEquipment(selectedConsultorioId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditEquipment = (eq: any) => {
    setEquipmentForm({
      id: eq.id,
      name: eq.name || "",
      equipment_type: eq.equipment_type || "",
      quantity: eq.quantity || 1,
      description: eq.description || "",
    });
  };

  const handleDeleteEquipment = async (eqId: number) => {
    if (!selectedConsultorioId) return;
    if (!window.confirm("¿Eliminar equipamiento?")) return;

    try {
      await deleteConsultorioEquipment(selectedConsultorioId, eqId);
      await loadEquipment(selectedConsultorioId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      {/* Alta / edición de consultorios */}
      <Card
        title="Consultorios"
        icon={<FaClinicMedical />}
        subtitle="Gestioná los consultorios y sus tipos"
      >
        <form onSubmit={handleConsultorioSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Nombre del consultorio</label>
              <input
                value={consultorioForm.name}
                onChange={(e) =>
                  handleConsultorioChange("name", e.target.value)
                }
                required
              />
            </div>
            <div className="form-field">
              <label>Tipo de consultorio</label>
              <input
                value={consultorioForm.consultorio_type}
                onChange={(e) =>
                  handleConsultorioChange("consultorio_type", e.target.value)
                }
                placeholder="Clínico, Pediátrico, Odontológico, etc."
                required
              />
            </div>
            <div className="form-field">
              <label>Piso</label>
              <input
                value={consultorioForm.floor}
                onChange={(e) =>
                  handleConsultorioChange("floor", e.target.value)
                }
              />
            </div>
            <div className="form-field">
              <label>Edificio / Sector</label>
              <input
                value={consultorioForm.building}
                onChange={(e) =>
                  handleConsultorioChange("building", e.target.value)
                }
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label>Descripción</label>
              <textarea
                value={consultorioForm.description}
                onChange={(e) =>
                  handleConsultorioChange("description", e.target.value)
                }
                rows={2}
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit">
              <FaPlus />
              <span>
                {consultorioForm.id ? "Actualizar consultorio" : "Guardar consultorio"}
              </span>
            </button>
          </div>
        </form>

        {/* Listado */}
        <div style={{ marginTop: "1rem", overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Piso</th>
                <th>Edificio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {consultorios.map((c) => (
                <tr
                  key={c.id}
                  style={{
                    background:
                      selectedConsultorioId === c.id ? "rgba(99, 179, 237, 0.12)" : "transparent",
                    cursor: "pointer",
                  }}
                  onClick={() => setSelectedConsultorioId(c.id)}
                >
                  <td>{c.id}</td>
                  <td>{c.name}</td>
                  <td>{c.consultorio_type}</td>
                  <td>{c.floor || "-"}</td>
                  <td>{c.building || "-"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditConsultorio(c);
                      }}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteConsultorio(c.id);
                      }}
                      style={{ marginLeft: "0.4rem" }}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
              {consultorios.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ fontSize: "0.8rem", padding: "0.6rem" }}>
                    No hay consultorios cargados todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Equipamiento del consultorio seleccionado */}
      <Card
        title="Equipamiento del consultorio"
        icon={<FaTools />}
        subtitle={
          selectedConsultorioId
            ? `Consultorio seleccionado: #${selectedConsultorioId}`
            : "Seleccioná un consultorio de la lista para ver y cargar equipamiento"
        }
      >
        <form onSubmit={handleEquipmentSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Nombre del equipo</label>
              <input
                value={equipmentForm.name}
                onChange={(e) =>
                  handleEquipmentChange("name", e.target.value)
                }
                required
              />
            </div>
            <div className="form-field">
              <label>Tipo de equipo</label>
              <input
                value={equipmentForm.equipment_type}
                onChange={(e) =>
                  handleEquipmentChange("equipment_type", e.target.value)
                }
                placeholder="Electromédico, mobiliario, etc."
              />
            </div>
            <div className="form-field">
              <label>Cantidad</label>
              <input
                type="number"
                min={1}
                value={equipmentForm.quantity}
                onChange={(e) =>
                  handleEquipmentChange("quantity", e.target.value)
                }
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label>Descripción</label>
              <textarea
                value={equipmentForm.description}
                onChange={(e) =>
                  handleEquipmentChange("description", e.target.value)
                }
                rows={2}
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit" disabled={!selectedConsultorioId}>
              <FaPlus />
              <span>
                {equipmentForm.id ? "Actualizar equipo" : "Agregar equipo"}
              </span>
            </button>
          </div>
        </form>

        <div style={{ marginTop: "1rem", overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Descripción</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((eq) => (
                <tr key={eq.id}>
                  <td>{eq.id}</td>
                  <td>{eq.name}</td>
                  <td>{eq.equipment_type || "-"}</td>
                  <td>{eq.quantity}</td>
                  <td>{eq.description || "-"}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => handleEditEquipment(eq)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDeleteEquipment(eq.id)}
                      style={{ marginLeft: "0.4rem" }}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
              {equipment.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ fontSize: "0.8rem", padding: "0.6rem" }}>
                    No hay equipamiento cargado para este consultorio.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

export default ConsultoriosPage;