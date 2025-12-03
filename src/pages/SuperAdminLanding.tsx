// src/pages/SuperAdminLanding.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// 👇 importante: import relativo para evitar el error
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

interface Clinic {
  id: number;
  name: string;
  description?: string | null;
  owner_id: number;
  created_at?: string;
  updated_at?: string;
}

const SuperAdminLanding: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Si no es SUPERADMIN, redirigimos (ajustá al rol que uses)
  useEffect(() => {
    if (!user) return;
    if (user.role !== "superadmin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  useEffect(() => {
    const loadClinics = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get<Clinic[]>("/clinics/superadmin/landing");
        setClinics(res.data);
      } catch (err: any) {
        console.error("Error loading clinics", err);
        setError("No se pudieron cargar las clínicas");
      } finally {
        setLoading(false);
      }
    };

    loadClinics();
  }, []);

  if (loading) {
    return <div className="p-6">Cargando clínicas...</div>;
  }

  if (error) {
    return <div className="p-6 text-red-500">{error}</div>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">
        Panel SuperAdmin - Clínicas
      </h1>

      {clinics.length === 0 ? (
        <p>No hay clínicas registradas todavía.</p>
      ) : (
        <table className="min-w-full border border-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="border px-3 py-2 text-left">ID</th>
              <th className="border px-3 py-2 text-left">Nombre</th>
              <th className="border px-3 py-2 text-left">Descripción</th>
              <th className="border px-3 py-2 text-left">Owner ID</th>
            </tr>
          </thead>
          <tbody>
            {clinics.map((c) => (
              <tr key={c.id}>
                <td className="border px-3 py-2">{c.id}</td>
                <td className="border px-3 py-2 font-medium">{c.name}</td>
                <td className="border px-3 py-2">
                  {c.description || <span className="text-gray-400">—</span>}
                </td>
                <td className="border px-3 py-2">{c.owner_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default SuperAdminLanding;