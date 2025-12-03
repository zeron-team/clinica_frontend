// clinica-frontend/src/pages/PatientsPage.tsx
import React, { useEffect, useState } from "react";
import { FaPlus, FaUserInjured, FaTrash } from "react-icons/fa";
import Card from "../components/Card";
import { fetchPatients, createPatient, deletePatient } from "../api/client";

function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    document: "",
    phone: "",
    email: "",
    birth_date: "",
    address: "",
    city: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  const loadPatients = async () => {
    setLoading(true);
    try {
      const data = await fetchPatients();
      setPatients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name) return;
    try {
      // Enviamos TODOS los campos, incluyendo birth_date, address, city, notes
      await createPatient(form);
      setForm({
        first_name: "",
        last_name: "",
        document: "",
        phone: "",
        email: "",
        birth_date: "",
        address: "",
        city: "",
        notes: "",
      });
      await loadPatients();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Eliminar paciente?")) return;
    try {
      await deletePatient(id);
      await loadPatients();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Card
        title="Nuevo paciente"
        icon={<FaUserInjured />}
        subtitle="Carga rápida de ficha básica"
        actions={
          <span className="badge badge-soft-blue">
            <FaPlus />
            <span>Alta rápida</span>
          </span>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Nombre</label>
              <input
                value={form.first_name}
                onChange={(e) => handleChange("first_name", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Apellido</label>
              <input
                value={form.last_name}
                onChange={(e) => handleChange("last_name", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Documento</label>
              <input
                value={form.document}
                onChange={(e) => handleChange("document", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Teléfono</label>
              <input
                value={form.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Fecha de nacimiento</label>
              <input
                type="date"
                value={form.birth_date}
                onChange={(e) => handleChange("birth_date", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Dirección</label>
              <input
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Ciudad</label>
              <input
                value={form.city}
                onChange={(e) => handleChange("city", e.target.value)}
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label>Notas</label>
              <textarea
                value={form.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                rows={2}
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit">
              <FaPlus />
              <span>Guardar paciente</span>
            </button>
          </div>
        </form>
      </Card>

      <Card
        title="Listado de pacientes"
        icon={<FaUserInjured />}
        subtitle={
          loading
            ? "Cargando pacientes..."
            : `Total: ${patients.length} registro(s)`
        }
      >
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Paciente</th>
                <th>Documento</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Dirección</th>
                <th>Ciudad</th>
                <th>Notas</th>
                <th>Fecha nac.</th>
                <th style={{ width: 80 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>
                    {p.last_name}, {p.first_name}
                  </td>
                  <td>{p.document || "-"}</td>
                  <td>{p.phone || "-"}</td>
                  <td>{p.email || "-"}</td>
                  <td>{p.address || "-"}</td>
                  <td>{p.city || "-"}</td>
                  <td>{p.notes || "-"}</td>
                  <td>{p.birth_date || "-"}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: "0.2rem 0.5rem", fontSize: "0.77rem" }}
                      onClick={() => handleDelete(p.id)}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
              {patients.length === 0 && !loading && (
                <tr>
                  <td colSpan={10} style={{ fontSize: "0.8rem", padding: "0.6rem" }}>
                    No hay pacientes cargados todavía.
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

export default PatientsPage;