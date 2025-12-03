// frontend/src/pages/DoctorsPage.tsx
import React, { useEffect, useState } from "react";
import { FaPlus, FaUserMd, FaTrash, FaEdit, FaTimes } from "react-icons/fa";
import Card from "../components/Card";
import DoctorSchedulePanel from "../components/DoctorSchedulePanel";
import {
  fetchDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  fetchMedicalUsers,
} from "../api/client";

function DoctorsPage() {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [usersOptions, setUsersOptions] = useState<any[]>([]);
  const [form, setForm] = useState({
    user_id: "",
    license_number: "",
    specialty: "",
    office_room: "",
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const loadDoctors = async () => {
    try {
      const data = await fetchDoctors();
      setDoctors(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const users = await fetchMedicalUsers();
        const mapped = users.map((u: any) => ({
          id: u.id,
          label: u.full_name ? u.full_name : u.username,
        }));
        setUsersOptions(mapped);
      } catch (err) {
        console.error(err);
      }
    };
    loadUsers();
  }, []);

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      user_id: "",
      license_number: "",
      specialty: "",
      office_room: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.user_id || !form.license_number || !form.specialty) return;

    try {
      setLoading(true);

      const payload = {
        user_id: Number(form.user_id),
        license_number: form.license_number,
        specialty: form.specialty,
        office_room: form.office_room,
      };

      if (editingId === null) {
        // Crear
        await createDoctor(payload);
      } else {
        // Actualizar
        await updateDoctor(editingId, payload);
      }

      resetForm();
      await loadDoctors();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (doctor: any) => {
    setEditingId(doctor.id);
    setForm({
      user_id: String(doctor.user_id),
      license_number: doctor.license_number || "",
      specialty: doctor.specialty || "",
      office_room: doctor.office_room || "",
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Eliminar médico?")) return;

    try {
      setLoading(true);
      await deleteDoctor(id);
      if (editingId === id) {
        resetForm();
      }
      await loadDoctors();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card
        title="Nuevo médico"
        icon={<FaUserMd />}
        subtitle="Asocia el médico a un usuario del sistema"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Usuario (médico/enfermero/auxiliar)</label>
              <select
                value={form.user_id}
                onChange={(e) => handleChange("user_id", e.target.value)}
                required
              >
                <option value="">Seleccioná</option>
                {usersOptions.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Matrícula</label>
              <input
                value={form.license_number}
                onChange={(e) => handleChange("license_number", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Especialidad</label>
              <input
                value={form.specialty}
                onChange={(e) => handleChange("specialty", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Consultorio</label>
              <input
                value={form.office_room}
                onChange={(e) => handleChange("office_room", e.target.value)}
              />
            </div>
          </div>
          <div className="form-actions" style={{ display: "flex", gap: "0.5rem" }}>
            <button className="btn" type="submit" disabled={loading}>
              <FaPlus />
              <span>
                {editingId === null
                  ? loading
                    ? "Guardando..."
                    : "Guardar médico"
                  : loading
                  ? "Actualizando..."
                  : "Actualizar médico"}
              </span>
            </button>
            {editingId !== null && (
              <button
                type="button"
                className="btn-outline"
                onClick={resetForm}
                disabled={loading}
              >
                <FaTimes />
                <span>Cancelar edición</span>
              </button>
            )}
          </div>
        </form>
      </Card>

      <Card
        title="Listado de médicos"
        icon={<FaUserMd />}
        subtitle={`Total: ${doctors.length} registro(s)`}
      >
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Matrícula</th>
                <th>Especialidad</th>
                <th>Consultorio</th>
                <th style={{ width: 140 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((d) => (
                <tr key={d.id}>
                  <td>{d.id}</td>
                  <td>{d.license_number}</td>
                  <td>{d.specialty}</td>
                  <td>{d.office_room || "-"}</td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{
                          padding: "0.2rem 0.5rem",
                          fontSize: "0.75rem",
                        }}
                        onClick={() => handleEdit(d)}
                      >
                        <FaEdit />
                        <span style={{ marginLeft: 4 }}>Editar</span>
                      </button>
                      <button
                        type="button"
                        className="btn-outline danger"
                        style={{
                          padding: "0.2rem 0.5rem",
                          fontSize: "0.75rem",
                        }}
                        onClick={() => handleDelete(d.id)}
                      >
                        <FaTrash />
                        <span style={{ marginLeft: 4 }}>Borrar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {doctors.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    style={{ fontSize: "0.8rem", padding: "0.6rem" }}
                  >
                    No hay médicos cargados todavía.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* PANEL DE AGENDA */}
      <DoctorSchedulePanel doctors={doctors} />
    </>
  );
}

export default DoctorsPage;