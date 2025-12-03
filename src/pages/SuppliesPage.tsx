// src/pages/SuppliesPage.tsx

import React, { useEffect, useState } from "react";
import { FaPills, FaPlus, FaArrowUp, FaArrowDown } from "react-icons/fa";
import Card from "../components/Card";
import {
  fetchSupplies,
  createSupply,
  addSupplyStock,
  consumeSupplyStock,
} from "../api/client";

interface SupplyLocationStock {
  consultorio_id: number | null;
  consultorio_name?: string | null;
  current_stock: number;
  min_stock: number;
}

interface MedicalSupply {
  id: number;
  name: string;
  description?: string | null;
  unit: string;
  min_stock: number; // depósito
  current_stock: number; // depósito
  is_active: boolean;
  created_at: string;
  updated_at: string;
  stocks?: SupplyLocationStock[]; // NUEVO
}

type StockAction = "IN" | "OUT";

// Opciones de unidad predefinidas
const UNIT_OPTIONS = [
  "Unidades",
  "Miligramo",
  "Kilo",
  "Mililitro",
  "Litro",
  "Caja",
];

function SuppliesPage() {
  const [supplies, setSupplies] = useState<MedicalSupply[]>([]);
  const [loading, setLoading] = useState(false);

  // Formulario de nuevo insumo
  const [form, setForm] = useState({
    name: "",
    description: "",
    unit: "Unidades",
    min_stock: 0,
    initial_stock: 0,
  });

  // Panel de ajuste de stock
  const [selectedSupply, setSelectedSupply] = useState<MedicalSupply | null>(
    null
  );
  const [stockAction, setStockAction] = useState<StockAction>("IN");
  const [stockQuantity, setStockQuantity] = useState<number>(0);
  const [stockNote, setStockNote] = useState<string>("");

  const loadSupplies = async () => {
    try {
      setLoading(true);
      const data = await fetchSupplies();
      setSupplies(data);
    } catch (err) {
      console.error("Error fetching supplies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSupplies();
  }, []);

  const handleChangeForm = (
    field: keyof typeof form,
    value: string | number
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCreateSupply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    try {
      await createSupply({
        name: form.name,
        description: form.description || null,
        unit: form.unit || "Unidades",
        min_stock: Number(form.min_stock) || 0,
        initial_stock: Number(form.initial_stock) || 0,
        is_active: true,
      });

      setForm({
        name: "",
        description: "",
        unit: "Unidades",
        min_stock: 0,
        initial_stock: 0,
      });

      await loadSupplies();
    } catch (err) {
      console.error("Error creating supply:", err);
    }
  };

  const openStockPanel = (supply: MedicalSupply, action: StockAction) => {
    setSelectedSupply(supply);
    setStockAction(action);
    setStockQuantity(0);
    setStockNote("");
  };

  const handleApplyStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupply) return;
    if (!stockQuantity || stockQuantity <= 0) return;

    try {
      if (stockAction === "IN") {
        await addSupplyStock(
          selectedSupply.id,
          stockQuantity,
          stockNote || undefined
        );
      } else {
        await consumeSupplyStock(
          selectedSupply.id,
          stockQuantity,
          stockNote || undefined
        );
      }

      setSelectedSupply(null);
      setStockQuantity(0);
      setStockNote("");
      await loadSupplies();
    } catch (err) {
      console.error("Error updating stock:", err);
    }
  };

  const isLowStock = (s: MedicalSupply) =>
    s.is_active && s.current_stock <= s.min_stock;

  return (
    <div className="ms-layout">
      {/* Alta de insumo */}
      <Card
        title="Nuevo insumo médico"
        icon={<FaPills />}
        subtitle="Registrar insumos, unidad de medida y stock mínimo recomendado."
      >
        <div className="ms-new">
          <div className="ms-section-title">Alta rápida</div>
          <div className="ms-section-subtitle">
            Esta información permitirá controlar faltantes y reposiciones.
          </div>

          <form onSubmit={handleCreateSupply}>
            <div className="form-grid ms-form-grid">
              <div className="form-field">
                <label>Nombre</label>
                <input
                  value={form.name}
                  onChange={(e) => handleChangeForm("name", e.target.value)}
                  required
                  placeholder="Ej: Guantes de látex"
                />
              </div>

              <div className="form-field">
                <label>Unidad</label>
                <select
                  value={form.unit}
                  onChange={(e) => handleChangeForm("unit", e.target.value)}
                >
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Stock mínimo</label>
                <input
                  type="number"
                  min={0}
                  value={form.min_stock}
                  onChange={(e) =>
                    handleChangeForm("min_stock", Number(e.target.value))
                  }
                />
              </div>

              <div className="form-field">
                <label>Stock inicial</label>
                <input
                  type="number"
                  min={0}
                  value={form.initial_stock}
                  onChange={(e) =>
                    handleChangeForm("initial_stock", Number(e.target.value))
                  }
                />
              </div>

              <div className="form-field form-field-full">
                <label>Descripción</label>
                <input
                  value={form.description}
                  onChange={(e) =>
                    handleChangeForm("description", e.target.value)
                  }
                  placeholder="Detalle opcional (talle, marca, presentación, etc.)"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn">
                <FaPlus />
                <span>Guardar insumo</span>
              </button>
            </div>
          </form>
        </div>
      </Card>

      {/* Listado de insumos y ajuste de stock */}
      <Card
        title="Stock de insumos médicos"
        icon={<FaPills />}
        subtitle={
          loading
            ? "Actualizando stock..."
            : `Total: ${supplies.length} insumo(s) registrado(s)`
        }
      >
        <div className="ms-list">
          <div className="ms-section-title">Depósito / Farmacia</div>
          <div className="ms-section-subtitle">
            Control de existencias por insumo, con alertas de stock bajo.
          </div>

          <div style={{ overflowX: "auto", marginTop: "0.75rem" }}>
            <table className="table ms-table">
              <thead>
                <tr>
                  <th>Insumo</th>
                  <th>Unidad</th>
                  <th>Stock actual</th>
                  <th>Stock mínimo</th>
                  <th>Estado</th>
                  <th style={{ width: "220px" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {supplies.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      {s.description && (
                        <div
                          style={{
                            fontSize: "0.8rem",
                            opacity: 0.8,
                            marginTop: "0.15rem",
                          }}
                        >
                          {s.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="chip chip-neutral">{s.unit}</span>
                    </td>
                    <td>{s.current_stock}</td>
                    <td>{s.min_stock}</td>
                    <td>
                      {s.is_active ? (
                        isLowStock(s) ? (
                          <span className="chip chip-warning">
                            Stock bajo
                          </span>
                        ) : (
                          <span className="chip chip-success">OK</span>
                        )
                      ) : (
                        <span className="chip chip-danger">Inactivo</span>
                      )}
                    </td>
                    <td>
                      <div className="ms-actions">
                        <button
                          type="button"
                          className="btn btn-pill btn-entry"
                          onClick={() => openStockPanel(s, "IN")}
                        >
                          <FaArrowUp />
                          <span>Entrada</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-pill btn-exit"
                          onClick={() => openStockPanel(s, "OUT")}
                        >
                          <FaArrowDown />
                          <span>Salida</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {supplies.length === 0 && !loading && (
                  <tr>
                    <td colSpan={6} className="table-loading">
                      No hay insumos cargados todavía.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Panel de ajuste de stock */}
          {selectedSupply && (
            <div className="ms-adjust-panel">
              <div className="ms-adjust-header">
                <div>
                  <div className="ms-adjust-title">
                    Ajustar stock: {selectedSupply.name}
                  </div>
                  <div className="ms-adjust-subtitle">
                    Stock actual: {selectedSupply.current_stock}{" "}
                    {selectedSupply.unit} · Mínimo: {selectedSupply.min_stock}
                  </div>
                </div>
                <div className="ms-adjust-mode-badge">
                  {stockAction === "IN" ? <FaArrowUp /> : <FaArrowDown />}
                  <span>
                    {stockAction === "IN"
                      ? "Entrada de stock"
                      : "Salida de stock"}
                  </span>
                </div>
              </div>

              <form onSubmit={handleApplyStock}>
                <div className="form-grid ms-adjust-grid">
                  <div className="form-field">
                    <label>Tipo de movimiento</label>
                    <select
                      value={stockAction}
                      onChange={(e) =>
                        setStockAction(e.target.value as StockAction)
                      }
                    >
                      <option value="IN">Entrada</option>
                      <option value="OUT">Salida</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Cantidad</label>
                    <input
                      type="number"
                      min={1}
                      value={stockQuantity}
                      onChange={(e) =>
                        setStockQuantity(Number(e.target.value))
                      }
                    />
                  </div>
                  <div className="form-field form-field-full">
                    <label>Nota (opcional)</label>
                    <input
                      value={stockNote}
                      onChange={(e) => setStockNote(e.target.value)}
                      placeholder="Ej: reposición mensual, consumo en consultorio, vencimientos, etc."
                    />
                  </div>
                </div>

                <div className="ms-adjust-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setSelectedSupply(null)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="btn">
                    {stockAction === "IN" ? <FaArrowUp /> : <FaArrowDown />}
                    <span>Aplicar movimiento</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

export default SuppliesPage;