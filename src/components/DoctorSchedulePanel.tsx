// frontend/src/components/DoctorSchedulePanel.tsx
import React, { useEffect, useMemo, useState } from "react";
import { FaClock, FaSave } from "react-icons/fa";
import { fetchDoctorSchedule, updateDoctorSchedule } from "../api/client";
import type { DoctorScheduleBlock } from "../api/client";

interface DoctorSchedulePanelProps {
  doctors: any[];
}

const weekdayLabels: Record<number, string> = {
  0: "Lunes",
  1: "Martes",
  2: "Miércoles",
  3: "Jueves",
  4: "Viernes",
  5: "Sábado",
  6: "Domingo",
};

const emptyBlock: DoctorScheduleBlock = {
  weekday: 0,
  start_time: "09:00",
  end_time: "13:00",
  is_active: true,
};

const DoctorSchedulePanel: React.FC<DoctorSchedulePanelProps> = ({ doctors }) => {
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [blocks, setBlocks] = useState<DoctorScheduleBlock[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // nombre del médico elegido
  const doctorLabel = useMemo(() => {
    if (!selectedDoctorId) return "";
    const doc = doctors.find((d) => d.id === selectedDoctorId);
    if (!doc) return "";
    return doc.specialty
      ? `${doc.specialty}`
      : doc.license_number
      ? doc.license_number
      : `Médico #${doc.id}`;
  }, [doctors, selectedDoctorId]);

  // cuando cambia la lista de médicos, seleccionar el primero si no hay uno seleccionado
  useEffect(() => {
    if (doctors.length > 0 && !selectedDoctorId) {
      setSelectedDoctorId(doctors[0].id);
    }
  }, [doctors, selectedDoctorId]);

  // cargar agenda cada vez que cambie el médico seleccionado
  useEffect(() => {
    const loadSchedule = async () => {
      if (!selectedDoctorId) return;
      setLoading(true);
      setError(null); // <-- IMPORTANTÍSIMO: limpiamos el warning rojo antes de cargar

      try {
        const data = await fetchDoctorSchedule(selectedDoctorId);
        // Convertimos "HH:MM:SS" a "HH:MM"
        const mapped: DoctorScheduleBlock[] = data.map((b: any) => ({
          weekday: b.weekday,
          start_time: (b.start_time || "").slice(0, 5),
          end_time: (b.end_time || "").slice(0, 5),
          is_active: b.is_active,
        }));
        setBlocks(mapped);
      } catch (err) {
        console.error("Error cargando agenda del médico:", err);
        setError("No se pudo cargar la agenda del médico.");
        setBlocks([]);
      } finally {
        setLoading(false);
      }
    };

    loadSchedule();
  }, [selectedDoctorId]);

  const handleChangeBlock = (
    index: number,
    field: keyof DoctorScheduleBlock,
    value: any
  ) => {
    setBlocks((prev) =>
      prev.map((b, i) =>
        i === index
          ? {
              ...b,
              [field]:
                field === "weekday"
                  ? Number(value)
                  : field === "is_active"
                  ? Boolean(value)
                  : value,
            }
          : b
      )
    );
  };

  const handleAddBlock = () => {
    setBlocks((prev) => [...prev, { ...emptyBlock }]);
  };

  const handleDeleteBlock = (index: number) => {
    setBlocks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!selectedDoctorId) return;
    setSaving(true);
    setError(null);

    try {
      // Enviamos tal cual "HH:MM"
      const payloadBlocks: DoctorScheduleBlock[] = blocks.map((b) => ({
        weekday: b.weekday,
        start_time: b.start_time,
        end_time: b.end_time,
        is_active: b.is_active,
      }));

      await updateDoctorSchedule(selectedDoctorId, payloadBlocks);
      // Volvemos a cargar desde el backend para quedar sincronizados
      const data = await fetchDoctorSchedule(selectedDoctorId);
      const mapped: DoctorScheduleBlock[] = data.map((b: any) => ({
        weekday: b.weekday,
        start_time: (b.start_time || "").slice(0, 5),
        end_time: (b.end_time || "").slice(0, 5),
        is_active: b.is_active,
      }));
      setBlocks(mapped);
      alert("Agenda guardada correctamente.");
    } catch (err) {
      console.error("Error guardando agenda:", err);
      setError("No se pudo guardar la agenda. Revisá los datos.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <div className="card-header-icon">
          <FaClock />
        </div>
        <div className="card-header-text">
          <h2 className="card-title">Agenda del médico</h2>
          <p className="card-subtitle">
            Bloques horarios para:{" "}
            <strong>{doctorLabel || "Seleccioná un médico"}</strong>
          </p>
        </div>
      </div>

      <div className="card-body">
        {/* Selector de médico */}
        <div className="form-field" style={{ maxWidth: 320, marginBottom: "1rem" }}>
          <label>Médico</label>
          <select
            value={selectedDoctorId ?? ""}
            onChange={(e) => {
              const value = e.target.value;
              setSelectedDoctorId(value ? Number(value) : null);
            }}
          >
            {doctors.length === 0 && <option value="">No hay médicos</option>}
            {doctors.length > 0 && <option value="">Seleccioná</option>}
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.specialty
                  ? `${d.specialty} (ID ${d.id})`
                  : d.license_number
                  ? `${d.license_number} (ID ${d.id})`
                  : `Médico #${d.id}`}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div style={{ color: "#c53030", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
            {error}
          </div>
        )}

        {loading && <div>Cargando agenda...</div>}

        {!loading && selectedDoctorId && (
          <>
            <div style={{ marginBottom: "0.5rem" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAddBlock}
              >
                + Agregar bloque horario
              </button>
            </div>

            <div style={{ overflowX: "auto" }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Día</th>
                    <th>Hora inicio</th>
                    <th>Hora fin</th>
                    <th>Activo</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map((b, index) => (
                    <tr key={index}>
                      <td>
                        <select
                          value={b.weekday}
                          onChange={(e) =>
                            handleChangeBlock(index, "weekday", e.target.value)
                          }
                        >
                          {Object.entries(weekdayLabels).map(([val, label]) => (
                            <option key={val} value={val}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="time"
                          value={b.start_time}
                          onChange={(e) =>
                            handleChangeBlock(index, "start_time", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="time"
                          value={b.end_time}
                          onChange={(e) =>
                            handleChangeBlock(index, "end_time", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={b.is_active}
                          onChange={(e) =>
                            handleChangeBlock(index, "is_active", e.target.checked)
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteBlock(index)}
                        >
                          Borrar
                        </button>
                      </td>
                    </tr>
                  ))}

                  {blocks.length === 0 && (
                    <tr>
                      <td colSpan={5} style={{ fontSize: "0.8rem", padding: "0.6rem" }}>
                        Este médico no tiene bloques de agenda configurados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn"
                onClick={handleSave}
                disabled={saving}
              >
                <FaSave style={{ marginRight: 4 }} />
                {saving ? "Guardando..." : "Guardar agenda"}
              </button>
            </div>
          </>
        )}

        {!loading && !selectedDoctorId && (
          <div style={{ fontSize: "0.8rem" }}>
            Primero seleccioná un médico para gestionar su agenda.
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorSchedulePanel;