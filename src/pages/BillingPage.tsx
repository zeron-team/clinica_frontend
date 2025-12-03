// clinica-frontend/src/pages/BillingPage.tsx

import React, { useEffect, useMemo, useState } from "react";
import { FaFileInvoiceDollar, FaPlus, FaTrash } from "react-icons/fa";
import axios from "axios";
import Card from "../components/Card";
import {
  fetchServices,
  createService,
  fetchInvoices,
  createInvoice,
  fetchPatients,
  fetchDoctors,
  updateService,
  deleteService,
} from "../api/client";

// -----------------------------
// Tipos auxiliares (frontend)
// -----------------------------

type Service = {
  id: number;
  code: string;
  description: string;
  price: number;
};

type Patient = {
  id: number;
  first_name?: string;
  last_name?: string;
};

type Doctor = {
  id: number;
  first_name?: string;
  last_name?: string;
  name?: string;
  full_name?: string;
};

type Invoice = {
  id: number;
  patient_id: number;
  doctor_id: number | null;
  created_at: string;
  total_amount: number;
  payment_method: string;
};

type InvoiceItemForm = {
  service_id: string;
  quantity: number;
};

type InvoiceFormState = {
  patient_id: string;
  doctor_id: string;
  payment_method: string;
  items: InvoiceItemForm[];
};

function BillingPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);

  const [serviceForm, setServiceForm] = useState({
    code: "",
    description: "",
    price: "",
  });
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);

  const [invoiceForm, setInvoiceForm] = useState<InvoiceFormState>({
    patient_id: "",
    doctor_id: "",
    payment_method: "Efectivo",
    items: [
      {
        service_id: "",
        quantity: 1,
      },
    ],
  });

  // -----------------------------
  // Helpers
  // -----------------------------

  const handleServiceChange = (field: string, value: string) => {
    setServiceForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetServiceForm = () => {
    setServiceForm({ code: "", description: "", price: "" });
    setEditingServiceId(null);
  };

  const handleInvoiceChange = (field: keyof InvoiceFormState, value: any) => {
    setInvoiceForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleInvoiceItemChange = (
    index: number,
    field: keyof InvoiceItemForm,
    value: any
  ) => {
    setInvoiceForm((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      return { ...prev, items };
    });
  };

  const handleAddItem = () => {
    setInvoiceForm((prev) => ({
      ...prev,
      items: [...prev.items, { service_id: "", quantity: 1 }],
    }));
  };

  const handleRemoveItem = (index: number) => {
    setInvoiceForm((prev) => {
      const items = [...prev.items];
      if (items.length === 1) return prev; // siempre al menos uno
      items.splice(index, 1);
      return { ...prev, items };
    });
  };

  const findPatientName = (id: number) => {
    const p = patients.find((x) => x.id === id);
    if (!p) return id;
    const ln = p.last_name ?? "";
    const fn = p.first_name ?? "";
    const label = `${ln}${ln && fn ? ", " : ""}${fn}`.trim();
    return label || `Paciente #${id}`;
  };

  const doctorLabel = (d: Doctor) => {
    // 1) Si existe last_name / first_name
    if (d.last_name || d.first_name) {
      const ln = d.last_name ?? "";
      const fn = d.first_name ?? "";
      const label = `${ln}${ln && fn ? ", " : ""}${fn}`.trim();
      if (label) return label;
    }
    // 2) Si tiene full_name
    if (d.full_name && d.full_name.trim() !== "") return d.full_name;
    // 3) Si tiene name genérico
    if (d.name && d.name.trim() !== "") return d.name;
    // 4) Fallback
    return `Médico #${d.id}`;
  };

  // Total estimado en base a los servicios seleccionados
  const estimatedTotal = useMemo(() => {
    let total = 0;
    for (const item of invoiceForm.items) {
      const srv = services.find((s) => s.id === Number(item.service_id));
      if (!srv) continue;
      const qty = Number(item.quantity) || 0;
      total += srv.price * qty;
    }
    return total;
  }, [invoiceForm.items, services]);

  // -----------------------------
  // Carga inicial
  // -----------------------------

  const loadAll = async () => {
    try {
      const [sv, inv, p, d] = await Promise.all([
        fetchServices(),
        fetchInvoices(),
        fetchPatients(),
        fetchDoctors(),
      ]);
      setServices(sv);
      setInvoices(inv);
      setPatients(p);
      setDoctors(d);
    } catch (err: any) {
      if (axios.isAxiosError(err)) {
        console.error(
          "Error cargando billing:",
          err.response?.status,
          err.response?.data
        );
        alert("No se pudieron cargar los datos de facturación.");
      } else {
        console.error("Error cargando billing:", err);
      }
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // -----------------------------
  // Acciones sobre servicios
  // -----------------------------

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.code || !serviceForm.description || !serviceForm.price)
      return;

    const payload = {
      code: serviceForm.code,
      description: serviceForm.description,
      price: parseFloat(serviceForm.price),
    };

    try {
      if (editingServiceId === null) {
        // Crear
        await createService(payload);
      } else {
        // Actualizar
        await updateService(editingServiceId, payload);
      }
      resetServiceForm();
      await loadAll();
    } catch (err: any) {
      if (axios.isAxiosError(err)) {
        const detail =
          (err.response?.data as any)?.detail ||
          (editingServiceId === null
            ? "Error al crear el servicio."
            : "Error al actualizar el servicio.");
        alert(detail);
        console.error("Error servicio:", err.response?.data);
      } else {
        console.error(err);
        alert("Error inesperado al guardar el servicio.");
      }
    }
  };

  const handleEditService = (srv: Service) => {
    setServiceForm({
      code: srv.code,
      description: srv.description,
      price: String(srv.price),
    });
    setEditingServiceId(srv.id);
  };

  const handleDeleteService = async (srv: Service) => {
    const confirm = window.confirm(
      `¿Seguro que querés borrar el servicio "${srv.code} - ${srv.description}"?`
    );
    if (!confirm) return;

    try {
      await deleteService(srv.id);
      if (editingServiceId === srv.id) {
        resetServiceForm();
      }
      await loadAll();
    } catch (err: any) {
      if (axios.isAxiosError(err)) {
        const detail =
          (err.response?.data as any)?.detail ||
          "No se pudo borrar el servicio.";
        alert(detail);
        console.error("Error deleteService:", err.response?.data);
      } else {
        console.error(err);
        alert("Error inesperado al borrar el servicio.");
      }
    }
  };

  // -----------------------------
  // Submit facturas
  // -----------------------------

  const handleInvoiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!invoiceForm.patient_id || !invoiceForm.doctor_id) {
      alert("Seleccioná paciente y médico.");
      return;
    }

    // Filtramos ítems vacíos
    const validItems = invoiceForm.items
      .filter((it) => it.service_id && it.quantity && Number(it.quantity) > 0)
      .map((it) => {
        const srv = services.find((s) => s.id === Number(it.service_id));
        if (!srv) return null;
        return {
          service_id: srv.id,
          quantity: Number(it.quantity),
          unit_price: srv.price,
        };
      })
      .filter(Boolean) as {
      service_id: number;
      quantity: number;
      unit_price: number;
    }[];

    if (validItems.length === 0) {
      alert("La factura debe tener al menos un ítem válido.");
      return;
    }

    try {
      await createInvoice({
        patient_id: Number(invoiceForm.patient_id),
        doctor_id: Number(invoiceForm.doctor_id),
        payment_method: invoiceForm.payment_method,
        items: validItems,
      });

      // Reset del formulario
      setInvoiceForm({
        patient_id: "",
        doctor_id: "",
        payment_method: "Efectivo",
        items: [
          {
            service_id: "",
            quantity: 1,
          },
        ],
      });

      await loadAll();
    } catch (err: any) {
      if (axios.isAxiosError(err)) {
        const detail =
          (err.response?.data as any)?.detail ||
          "Error al generar la factura.";
        alert(detail);
        console.error("Error createInvoice:", err.response?.data);
      } else {
        console.error(err);
        alert("Error inesperado al generar la factura.");
      }
    }
  };

  // -----------------------------
  // Render
  // -----------------------------

  return (
    <>
      {/* Servicios / prestaciones */}
      <Card
        title="Servicios / prestaciones"
        icon={<FaFileInvoiceDollar />}
        subtitle="Definí códigos y valores para facturación"
      >
        <form onSubmit={handleServiceSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Código</label>
              <input
                value={serviceForm.code}
                onChange={(e) => handleServiceChange("code", e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label>Descripción</label>
              <input
                value={serviceForm.description}
                onChange={(e) =>
                  handleServiceChange("description", e.target.value)
                }
                required
              />
            </div>
            <div className="form-field">
              <label>Precio</label>
              <input
                type="number"
                step="0.01"
                value={serviceForm.price}
                onChange={(e) => handleServiceChange("price", e.target.value)}
                required
              />
            </div>
          </div>
          <div className="form-actions" style={{ gap: "0.75rem" }}>
            <button className="btn" type="submit">
              <FaPlus />
              <span>
                {editingServiceId === null
                  ? "Guardar servicio"
                  : "Actualizar servicio"}
              </span>
            </button>
            {editingServiceId !== null && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={resetServiceForm}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>

        <div style={{ marginTop: "0.9rem", overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Código</th>
                <th>Descripción</th>
                <th>Precio</th>
                <th style={{ width: "140px" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.code}</td>
                  <td>{s.description}</td>
                  <td>${s.price}</td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: "0.5rem",
                        justifyContent: "flex-start",
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => handleEditService(s)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        onClick={() => handleDeleteService(s)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    style={{ fontSize: "0.8rem", padding: "0.6rem" }}
                  >
                    No hay servicios cargados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Nueva factura */}
      <Card
        title="Nueva factura"
        icon={<FaFileInvoiceDollar />}
        subtitle="Armá la factura con varias prestaciones y seleccioná el médico que atendió"
      >
        <form onSubmit={handleInvoiceSubmit}>
          <div className="form-grid">
            {/* Paciente */}
            <div className="form-field">
              <label>Paciente</label>
              <select
                value={invoiceForm.patient_id}
                onChange={(e) =>
                  handleInvoiceChange("patient_id", e.target.value)
                }
                required
              >
                <option value="">Seleccioná</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {findPatientName(p.id)}
                  </option>
                ))}
              </select>
            </div>

            {/* Médico */}
            <div className="form-field">
              <label>Médico</label>
              <select
                value={invoiceForm.doctor_id}
                onChange={(e) =>
                  handleInvoiceChange("doctor_id", e.target.value)
                }
                required
              >
                <option value="">Seleccioná</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {doctorLabel(d)}
                  </option>
                ))}
              </select>
            </div>

            {/* Forma de pago */}
            <div className="form-field">
              <label>Forma de pago</label>
              <select
                value={invoiceForm.payment_method}
                onChange={(e) =>
                  handleInvoiceChange("payment_method", e.target.value)
                }
              >
                <option>Efectivo</option>
                <option>Débito</option>
                <option>Crédito</option>
                <option>Transferencia</option>
              </select>
            </div>
          </div>

          {/* Ítems de la factura */}
          <h4 style={{ marginTop: "1.2rem", marginBottom: "0.6rem" }}>
            Ítems de la factura
          </h4>
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: "40%" }}>Servicio</th>
                  <th style={{ width: "15%" }}>Cantidad</th>
                  <th style={{ width: "20%" }}>Subtotal</th>
                  <th style={{ width: "10%" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {invoiceForm.items.map((item, index) => {
                  const srv = services.find(
                    (s) => s.id === Number(item.service_id)
                  );
                  const qty = Number(item.quantity) || 0;
                  const subtotal = srv ? srv.price * qty : 0;

                  return (
                    <tr key={index}>
                      <td>
                        <select
                          value={item.service_id}
                          onChange={(e) =>
                            handleInvoiceItemChange(
                              index,
                              "service_id",
                              e.target.value
                            )
                          }
                        >
                          <option value="">Seleccioná</option>
                          {services.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.code} - {s.description}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleInvoiceItemChange(
                              index,
                              "quantity",
                              Number(e.target.value)
                            )
                          }
                        />
                      </td>
                      <td>${subtotal.toFixed(2)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          onClick={() => handleRemoveItem(index)}
                          title="Eliminar ítem"
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginTop: "0.8rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <button type="button" className="btn" onClick={handleAddItem}>
              <FaPlus />
              <span>Agregar ítem</span>
            </button>

            <div style={{ fontWeight: 600 }}>
              Total estimado: ${estimatedTotal.toFixed(2)}
            </div>

            <button className="btn" type="submit">
              <FaPlus />
              <span>Generar factura</span>
            </button>
          </div>
        </form>
      </Card>

      {/* Resumen de facturas */}
      <Card
        title="Resumen de facturas"
        icon={<FaFileInvoiceDollar />}
        subtitle={`Total: ${invoices.length} factura(s)`}
      >
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Paciente</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Forma de pago</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.id}</td>
                  <td>{findPatientName(inv.patient_id)}</td>
                  <td>{inv.created_at}</td>
                  <td>${inv.total_amount}</td>
                  <td>{inv.payment_method}</td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    style={{ fontSize: "0.8rem", padding: "0.6rem" }}
                  >
                    No hay facturas generadas todavía.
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

export default BillingPage;