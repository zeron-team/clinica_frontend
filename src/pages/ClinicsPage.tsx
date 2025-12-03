// src/pages/ClinicsPage.tsx

import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { FaClinicMedical } from "react-icons/fa";
import "./clinics.css";

type Clinic = {
  id: number;
  name: string;
  description?: string | null;
  owner_id: number;
  owner_username?: string | null;
  owner_full_name?: string | null;
  created_at?: string;
};

type UserOption = {
  id: number;
  username: string;
  full_name?: string | null;
  role: string;
};

const ClinicsPage: React.FC = () => {
  const { userInfo } = useAuth();
  const navigate = useNavigate();

  // 🔑 Permisos: superuser o rol admin
  const role = userInfo?.role?.toLowerCase() || "";
  const isSuperAdmin = userInfo?.is_superuser === true || role === "admin";

  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [owners, setOwners] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ownerId, setOwnerId] = useState<number | "">("");

  // Si no es superadmin/admin, por ahora bloqueamos el acceso
  useEffect(() => {
    if (!isSuperAdmin) {
      // navigate("/"); // si quisieras redirigir
    }
  }, [isSuperAdmin, navigate]);

  const loadClinics = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await api.get<Clinic[]>("/clinics");
      setClinics(res.data);
    } catch (err: any) {
      console.error("Error cargando clínicas", err);
      setError("No se pudieron cargar las clínicas.");
    } finally {
      setLoading(false);
    }
  };

  const loadOwners = async () => {
    try {
      const res = await api.get<UserOption[]>("/users", {
        params: { role: "admin" },
      });
      setOwners(res.data);
    } catch (err) {
      console.warn(
        "No se pudieron cargar los posibles dueños de clínica",
        err
      );
    }
  };

  useEffect(() => {
    loadClinics();
    if (isSuperAdmin) {
      loadOwners();
    }
  }, [isSuperAdmin]);

  const handleCreateClinic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    if (!name.trim() || !ownerId) {
      setError("Nombre y dueño son obligatorios.");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      const payload = {
        name: name.trim(),
        description: description.trim() || null,
        owner_id: ownerId,
      };

      const res = await api.post<Clinic>("/clinics", payload);

      setClinics((prev) => [...prev, res.data]);
      setName("");
      setDescription("");
      setOwnerId("");
    } catch (err: any) {
      console.error("Error creando clínica", err);
      setError(
        err?.response?.data?.detail ||
          "No se pudo crear la clínica. Ver logs del backend."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClinic = async (clinicId: number) => {
    if (!isSuperAdmin) return;
    if (
      !window.confirm(
        "¿Eliminar esta clínica? Esta acción no se puede deshacer."
      )
    ) {
      return;
    }

    try {
      await api.delete(`/clinics/${clinicId}`);
      setClinics((prev) => prev.filter((c) => c.id !== clinicId));
    } catch (err: any) {
      console.error("Error borrando clínica", err);
      setError(
        err?.response?.data?.detail ||
          "No se pudo borrar la clínica. Ver logs del backend."
      );
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="app-page clinics-page">
        <div className="app-page-header clinics-header">
          <div className="clinics-header-main">
            <div className="clinics-header-icon">
              <FaClinicMedical />
            </div>
            <div>
              <h1>Clínicas</h1>
              <p>Tu usuario no tiene permisos para gestionar clínicas.</p>
            </div>
          </div>
        </div>
        <div className="app-card clinics-card">
          <p>No tenés permisos para gestionar clínicas.</p>
        </div>
      </div>
    );
  }

  const roleLabel = userInfo?.is_superuser
    ? "Superadmin"
    : userInfo?.role || "Admin";

  return (
    <div className="app-page clinics-page">
      <div className="app-page-header clinics-header">
        <div className="clinics-header-main">
          <div className="clinics-header-icon">
            <FaClinicMedical />
          </div>
          <div>
            <h1>Gestión de clínicas</h1>
            <p>
              Como <strong>{roleLabel}</strong> podés crear clínicas, asignar
              un usuario dueño y administrar un multiclínica autónomo.
            </p>
          </div>
        </div>
        <div className="clinics-header-meta">
          <span className="pill pill-role">{roleLabel}</span>
          <span className="pill pill-count">
            {clinics.length} clínica{clinics.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {error && (
        <div className="app-alert app-alert-error" style={{ marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Formulario para crear clínica */}
      <div className="app-card clinics-card clinics-form-card">
        <div className="clinics-card-header">
          <div>
            <h2>Nueva clínica</h2>
            <span className="clinics-card-subtitle">
              Completa los datos básicos y asigná un administrador principal.
            </span>
          </div>
        </div>

        <form
          onSubmit={handleCreateClinic}
          className="form-grid clinics-form-grid"
        >
          <div className="clinics-form-field">
            <label className="form-label">Nombre de la clínica *</label>
            <input
              className="form-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Clínica Centro Norte"
              required
            />
          </div>

          <div className="clinics-form-field clinics-form-field--wide">
            <label className="form-label">Descripción</label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej: Clínica especializada en odontología y diagnóstico por imágenes."
              rows={3}
            />
          </div>

          <div className="clinics-form-field">
            <label className="form-label">
              Dueño / Administrador principal *
            </label>
            <select
              className="form-input"
              value={ownerId}
              onChange={(e) =>
                setOwnerId(e.target.value ? Number(e.target.value) : "")
              }
              required
            >
              <option value="">Seleccionar usuario...</option>
              {owners.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username}
                  {u.full_name ? ` - ${u.full_name}` : ""} ({u.role})
                </option>
              ))}
            </select>
            <small className="clinics-help-text">
              Este usuario será el admin exclusivo de esta clínica.
            </small>
          </div>

          <div className="clinics-form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Guardando..." : "Crear clínica"}
            </button>
          </div>
        </form>
      </div>

      {/* Listado de clínicas */}
      <div className="app-card clinics-card clinics-list-card">
        <div className="clinics-card-header">
          <div>
            <h2>Clínicas registradas</h2>
            <span className="clinics-card-subtitle">
              Visualizá y administrá las clínicas activas en el sistema.
            </span>
          </div>
        </div>

        {loading ? (
          <p>Cargando clínicas...</p>
        ) : clinics.length === 0 ? (
          <p className="clinics-empty-text">
            No hay clínicas cargadas todavía. Comenzá creando la primera
            clínica.
          </p>
        ) : (
          <div className="table-responsive">
            <table className="app-table clinics-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Dueño</th>
                  <th>Creada</th>
                  <th style={{ width: 120 }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {clinics.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td className="clinics-table-name">{c.name}</td>
                    <td className="clinics-table-description">
                      {c.description || "-"}
                    </td>
                    <td>
                      {c.owner_full_name || c.owner_username || c.owner_id}
                    </td>
                    <td>
                      {c.created_at
                        ? new Date(c.created_at).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>
                      <button
                        className="btn btn-outline-danger"
                        onClick={() => handleDeleteClinic(c.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClinicsPage;