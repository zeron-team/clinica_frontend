// clinica-frontend/src/pages/UsersPage.tsx
import React, { useEffect, useState } from "react";
import { FaUserShield, FaPlus, FaTrash, FaUserCog } from "react-icons/fa";
import Card from "../components/Card";
import { fetchUsers, createUser, deleteUser } from "../api/client";
import axios from "axios";

const ROLES = ["admin", "recepcion", "medico", "paciente"];

interface User {
  id: number | string;
  username: string;
  full_name?: string | null;
  email?: string | null;
  role: string;
  is_active: boolean;
}

interface UserForm {
  username: string;
  full_name: string;
  email: string;
  role: string;
  password: string;
  is_active: boolean;
}

function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState<UserForm>({
    username: "",
    full_name: "",
    email: "",
    role: "recepcion",
    password: "",
    is_active: true,
  });
  const [loading, setLoading] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await fetchUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      alert("Error cargando usuarios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChange = (field: keyof UserForm, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username || !form.password) {
      alert("Usuario y contraseña son obligatorios");
      return;
    }
    try {
      await createUser(form);
      setForm({
        username: "",
        full_name: "",
        email: "",
        role: "recepcion",
        password: "",
        is_active: true,
      });
      await loadUsers();
    } catch (err: any) {
      console.error(err);
      // Mostrar detalle que viene del backend si existe
      const msg =
        axios.isAxiosError(err) && err.response?.data?.detail
          ? err.response.data.detail
          : "Error creando usuario";
      alert(msg);
    }
  };

  const handleDelete = async (id: number | string) => {
    if (!window.confirm("¿Eliminar usuario?")) return;
    try {
      await deleteUser(id);
      await loadUsers();
    } catch (err) {
      console.error(err);
      alert("No se pudo eliminar el usuario");
    }
  };

  return (
    <>
      <Card
        title="Nuevo usuario"
        icon={<FaUserShield />}
        subtitle="Creación de cuentas de acceso con rol"
        actions={
          <span className="badge badge-soft-blue">
            <FaUserCog />
            <span>Roles y permisos básicos</span>
          </span>
        }
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Usuario</label>
              <input
                value={form.username}
                onChange={(e) => handleChange("username", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Nombre completo</label>
              <input
                value={form.full_name}
                onChange={(e) => handleChange("full_name", e.target.value)}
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
              <label>Rol</label>
              <select
                value={form.role}
                onChange={(e) => handleChange("role", e.target.value)}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Contraseña</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => handleChange("password", e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit" disabled={loading}>
              <FaPlus />
              <span>{loading ? "Creando..." : "Crear usuario"}</span>
            </button>
          </div>
        </form>
      </Card>

      <Card
        title="Listado de usuarios"
        icon={<FaUserShield />}
        subtitle={`Total: ${users.length} usuario(s)`}
      >
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Activo</th>
                <th style={{ width: 80 }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.username}</td>
                  <td>{u.full_name || "-"}</td>
                  <td>{u.email || "-"}</td>
                  <td>{u.role}</td>
                  <td>{u.is_active ? "Sí" : "No"}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: "0.2rem 0.5rem", fontSize: "0.77rem" }}
                      onClick={() => handleDelete(u.id)}
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    style={{ fontSize: "0.8rem", padding: "0.6rem" }}
                  >
                    No hay usuarios creados todavía.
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

export default UsersPage;