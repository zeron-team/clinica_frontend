// src/pages/DoctorLicensesPage.tsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import "./DoctorLicensesPage.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8000";

type LicenseStatus = "APPROVED" | "PENDING" | "CANCELLED";

export interface DoctorLicense {
  id: number;
  doctor_id: number;
  start_date: string; // "YYYY-MM-DD"
  end_date: string;   // "YYYY-MM-DD"
  reason: string;
  description: string | null;
  status: string;
}

export interface DoctorSummary {
  id: number;
  first_name: string;
  last_name: string;
  specialty?: string | null;
}

interface LicenseFormState {
  doctor_id: string;
  start_date: string;
  end_date: string;
  reason: string;
  description: string;
}

const emptyForm: LicenseFormState = {
  doctor_id: "",
  start_date: "",
  end_date: "",
  reason: "",
  description: "",
};

const DoctorLicensesPage: React.FC = () => {
  const { token } = useAuth();

  const [licenses, setLicenses] = useState<DoctorLicense[]>([]);
  const [doctors, setDoctors] = useState<DoctorSummary[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<number | null>(null);
  const [form, setForm] = useState<LicenseFormState>(emptyForm);

  const [searchDoctor, setSearchDoctor] = useState<string>("");

  // --------- headers ---------
  const authHeaders = () => {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };
    if (token) {
      (headers as any).Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  const getDoctorLabel = (id: number) => {
    const d = doctors.find((doc) => doc.id === id);
    if (!d) return `#${id}`;
    const fullName = `${d.first_name} ${d.last_name}`.trim();
    return d.specialty ? `${fullName} (${d.specialty})` : fullName;
  };

  // --------- fetch licencias ----------
  const fetchLicenses = async () => {
    try {
      setLoading(true);
      setError(null);

      const url = `${API_BASE_URL}/doctor-licenses`;
      const res = await fetch(url, {
        method: "GET",
        headers: authHeaders(),
      });

      if (!res.ok) {
        throw new Error(`Error ${res.status}`);
      }

      const data: DoctorLicense[] = await res.json();
      setLicenses(data);
    } catch (err: any) {
      console.error(err);
      setError("No se pudo obtener la lista de licencias.");
    } finally {
      setLoading(false);
    }
  };

  // --------- fetch médicos ----------
  const fetchDoctors = async () => {
    try {
      setError(null);

      const url = `${API_BASE_URL}/doctors/`;
      const res = await fetch(url, {
        method: "GET",
        headers: authHeaders(),
      });

      if (!res.ok) {
        throw new Error(`Error ${res.status}`);
      }

      const data: DoctorSummary[] = await res.json();
      setDoctors(data);
    } catch (err: any) {
      console.error("No se pudo cargar la lista de médicos", err);
      setError("No se pudo cargar la lista de médicos.");
    }
  };

  useEffect(() => {
    fetchLicenses();
    fetchDoctors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --------- modal / form ----------
  const openCreateModal = () => {
    setIsEditing(false);
    setCurrentId(null);
    setForm(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (license: DoctorLicense) => {
    setIsEditing(true);
    setCurrentId(license.id);
    setForm({
      doctor_id: String(license.doctor_id),
      start_date: license.start_date,
      end_date: license.end_date,
      reason: license.reason,
      description: license.description || "",
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentId(null);
    setIsEditing(false);
    setForm(emptyForm);
  };

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLSelectElement>
      | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // --------- submit ----------
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.doctor_id) {
      setError("Debe seleccionar un médico.");
      return;
    }
    if (!form.start_date) {
      setError("Debe indicar la fecha desde.");
      return;
    }
    if (!form.end_date) {
      setError("Debe indicar la fecha hasta.");
      return;
    }
    if (!form.reason.trim()) {
      setError("Debe indicar un motivo.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload = {
        doctor_id: Number(form.doctor_id),
        start_date: form.start_date,
        end_date: form.end_date,
        reason: form.reason.trim(),
        description: form.description.trim() || null,
      };

      let url = `${API_BASE_URL}/doctor-licenses`;
      let method: "POST" | "PUT" = "POST";

      if (isEditing && currentId !== null) {
        url = `${API_BASE_URL}/doctor-licenses/${currentId}`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error ${res.status}`);
      }

      await fetchLicenses();
      closeModal();
    } catch (err: any) {
      console.error(err);
      setError("No se pudo guardar la licencia.");
    } finally {
      setLoading(false);
    }
  };

  // --------- delete ----------
  const handleDelete = async (license: DoctorLicense) => {
    const ok = window.confirm(
      `¿Eliminar la licencia #${license.id} del médico ${getDoctorLabel(
        license.doctor_id
      )}?`
    );
    if (!ok) return;

    try {
      setLoading(true);
      setError(null);

      const url = `${API_BASE_URL}/doctor-licenses/${license.id}`;
      const res = await fetch(url, {
        method: "DELETE",
        headers: authHeaders(),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error ${res.status}`);
      }

      await fetchLicenses();
    } catch (err: any) {
      console.error(err);
      setError("No se pudo eliminar la licencia.");
    } finally {
      setLoading(false);
    }
  };

  // --------- filtro ----------
  const filteredLicenses = licenses.filter((lic) => {
    if (!searchDoctor.trim()) return true;
    const label = getDoctorLabel(lic.doctor_id).toLowerCase();
    return label.includes(searchDoctor.trim().toLowerCase());
  });

  return (
    <div className="page-container doctor-licenses-page">
      <header className="doctor-licenses-header">
        <div>
          <h1>Licencias de Médicos</h1>
          <p>
            Registrá ausencias del equipo médico con fechas, motivo y
            descripción.
          </p>
        </div>

        <button className="btn-primary" onClick={openCreateModal}>
          + Nueva licencia
        </button>
      </header>

      <section className="doctor-licenses-filters">
        <div className="filter-item">
          <label>Buscar por médico:</label>
          <input
            type="text"
            placeholder="Ej: Ana Pérez..."
            value={searchDoctor}
            onChange={(e) => setSearchDoctor(e.target.value)}
            className="filter-input"
          />
        </div>

        {loading && <span className="status-text">Cargando...</span>}
        {error && <span className="status-text error">{error}</span>}
      </section>

      <div className="table-card">
        <div className="table-wrapper">
          <table className="doctor-licenses-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Médico</th>
                <th>Desde</th>
                <th>Hasta</th>
                <th>Motivo</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredLicenses.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-row">
                    No hay licencias para mostrar.
                  </td>
                </tr>
              ) : (
                filteredLicenses.map((lic) => (
                  <tr key={lic.id}>
                    <td>{lic.id}</td>
                    <td>{getDoctorLabel(lic.doctor_id)}</td>
                    <td>{lic.start_date}</td>
                    <td>{lic.end_date}</td>
                    <td>{lic.reason}</td>
                    <td>{lic.description || "-"}</td>
                    <td>{lic.status}</td>
                    <td className="actions-cell">
                      <button
                        type="button"
                        className="btn-secondary"
                        onClick={() => openEditModal(lic)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => handleDelete(lic)}
                      >
                        Borrar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{isEditing ? "Editar licencia" : "Nueva licencia"}</h2>

            <form onSubmit={handleSubmit} className="doctor-license-form">
              <div className="form-group">
                <label>Médico *</label>
                <select
                  name="doctor_id"
                  value={form.doctor_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione un médico</option>
                  {doctors.map((d) => (
                    <option key={d.id} value={d.id}>
                      {getDoctorLabel(d.id)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Fecha desde *</label>
                  <input
                    type="date"
                    name="start_date"
                    value={form.start_date}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Fecha hasta *</label>
                  <input
                    type="date"
                    name="end_date"
                    value={form.end_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Motivo *</label>
                <input
                  type="text"
                  name="reason"
                  value={form.reason}
                  onChange={handleChange}
                  placeholder="Vacaciones, Enfermedad..."
                  required
                />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Detalle adicional (opcional)"
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={closeModal}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                >
                  {loading
                    ? "Guardando..."
                    : isEditing
                    ? "Guardar cambios"
                    : "Crear"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorLicensesPage;