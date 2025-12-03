// clinica-frontend/src/pages/AppointmentsPage.tsx

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  FaCalendarAlt,
  FaList,
  FaPlus,
  FaUserMd,
  FaUserInjured,
} from "react-icons/fa";
import Card from "../components/Card";
import {
  fetchAppointments,
  fetchDoctors,
  fetchPatients,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  fetchDoctorAvailability,
  fetchDoctorLicensesForCalendar,
  fetchDoctorSchedule,
} from "../api/client";
import type {
  DoctorLicenseCalendar,
  DoctorScheduleResponse,
  AppointmentCreatePayload,
} from "../api/client";

/** Helpers para trabajar con fechas/horas **/

// YYYY-MM-DD para agrupar en calendario (ahora usamos directamente el campo date).
const toDateKey = (isoOrDateString: string) => {
  const d = new Date(isoOrDateString);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

// dd/mm/aaaa para mostrar en listado
const formatDateFromIso = (isoString: string) => {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("es-AR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};

// HH:MM para mostrar en listado / calendario
const formatTimeFromIso = (isoString: string) => {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const extractDateFromIso = (isoString: string) => {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const extractTimeFromIso = (isoString: string) => {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
};

// Helper: convierte un Date a "YYYY-MM-DDTHH:MM:SS" en horario local
const toLocalIsoString = (d: Date): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  const ss = String(d.getSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`;
};

// Umbral para considerar "día completo" de agenda (en minutos)
const FULL_DAY_MINUTES = 6 * 60; // 6 horas o más = verde, menos = parcial (celeste)

function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("");

  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [doctorLicenses, setDoctorLicenses] = useState<DoctorLicenseCalendar[]>(
    []
  );
  const [doctorSchedule, setDoctorSchedule] =
    useState<DoctorScheduleResponse[]>([]);

  const [form, setForm] = useState({
    id: null as number | null,
    patient_id: "",
    doctor_id: "",
    date: "",
    time: "",
    durationMinutes: "30", // por defecto 30 minutos
    status: "programado",
    reason: "",
  });

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  // Día de hoy en formato YYYY-MM-DD para resaltar en el calendario
  const todayStr = useMemo(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }, []);

  const loadData = async () => {
    try {
      const [apps, docs, pats] = await Promise.all([
        fetchAppointments(),
        fetchDoctors(),
        fetchPatients(),
      ]);
      setAppointments(apps);
      setDoctors(docs);
      setPatients(pats);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (field: string, value: any) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Cargar horarios disponibles cada vez que cambie doctor o fecha
  useEffect(() => {
    const loadAvailability = async () => {
      if (!form.doctor_id || !form.date) {
        setAvailableTimes([]);
        return;
      }
      try {
        const times = await fetchDoctorAvailability(
          Number(form.doctor_id),
          form.date
        );
        setAvailableTimes(times || []);
      } catch (err) {
        console.error(err);
        setAvailableTimes([]);
      }
    };

    loadAvailability();
  }, [form.doctor_id, form.date]);

  // Cargar licencias + agenda del médico seleccionado para el calendario
  useEffect(() => {
    const loadLicensesAndSchedule = async () => {
      if (!selectedDoctorId) {
        setDoctorLicenses([]);
        setDoctorSchedule([]);
        return;
      }
      try {
        const [licenses, schedule] = await Promise.all([
          fetchDoctorLicensesForCalendar(Number(selectedDoctorId)),
          fetchDoctorSchedule(Number(selectedDoctorId)),
        ]);
        setDoctorLicenses(licenses || []);
        setDoctorSchedule(schedule || []);
      } catch (err) {
        console.error("Error cargando licencias/agenda del médico:", err);
        setDoctorLicenses([]);
        setDoctorSchedule([]);
      }
    };

    loadLicensesAndSchedule();
  }, [selectedDoctorId]);

  // Map de licencias por día y set de días con licencia
  const doctorLicensesByDate = useMemo(() => {
    const map: Record<string, DoctorLicenseCalendar[]> = {};
    doctorLicenses.forEach((lic) => {
      const start = new Date(lic.start_date);
      const end = lic.end_date ? new Date(lic.end_date) : new Date(lic.start_date);

      let current = new Date(start);
      while (current <= end) {
        const yyyy = current.getFullYear();
        const mm = String(current.getMonth() + 1).padStart(2, "0");
        const dd = String(current.getDate()).padStart(2, "0");
        const key = `${yyyy}-${mm}-${dd}`;
        if (!map[key]) map[key] = [];
        map[key].push(lic);
        current = new Date(
          current.getFullYear(),
          current.getMonth(),
          current.getDate() + 1
        );
      }
    });
    return map;
  }, [doctorLicenses]);

  const licenseDaysSet = useMemo(() => {
    return new Set<string>(Object.keys(doctorLicensesByDate));
  }, [doctorLicensesByDate]);

  // Info de agenda por weekday (0=lunes ... 6=domingo, estilo Python weekday())
  const weekdayScheduleInfo = useMemo(() => {
    type Info = { totalMinutes: number };
    const map: Record<number, Info> = {};

    doctorSchedule.forEach((block) => {
      if (!block.is_active) return;

      const weekday = block.weekday; // asumimos 0=lunes, 6=domingo (igual que backend)
      const [sh, sm] = String(block.start_time)
        .split(":")
        .map((n) => parseInt(n, 10));
      const [eh, em] = String(block.end_time)
        .split(":")
        .map((n) => parseInt(n, 10));
      const startMinutes = sh * 60 + sm;
      const endMinutes = eh * 60 + em;
      const diff = endMinutes - startMinutes;
      if (diff <= 0) return;

      if (!map[weekday]) {
        map[weekday] = { totalMinutes: diff };
      } else {
        map[weekday].totalMinutes += diff;
      }
    });

    return map;
  }, [doctorSchedule]);

  // Devuelve true si el médico tiene agenda activa ese día
  const doctorHasScheduleForDate = (dateStr: string): boolean => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return false;
    // JS: 0=domingo..6=sábado => Python weekday: (js+6)%7
    const pythonWeekday = (d.getDay() + 6) % 7;
    return !!weekdayScheduleInfo[pythonWeekday];
  };

  // Lista de horarios que se van a mostrar en el select (incluye el actual por si está ocupado)
  const timesForSelect = useMemo(() => {
    let base: string[];
    if (!form.time || availableTimes.includes(form.time)) {
      base = [...availableTimes];
    } else {
      base = [form.time, ...availableTimes];
    }

    const seen = new Set<string>();
    const unique = base.filter((t) => {
      if (seen.has(t)) return false;
      seen.add(t);
      return true;
    });

    return unique;
  }, [availableTimes, form.time]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patient_id || !form.doctor_id || !form.date || !form.time) return;

    try {
      const duration = form.durationMinutes
        ? Number(form.durationMinutes)
        : undefined;

      // Construimos start_datetime y end_datetime que pide el backend
      const start = new Date(`${form.date}T${form.time}:00`);
      const start_datetime = toLocalIsoString(start);

      let end_datetime = start_datetime;
      if (duration && !Number.isNaN(start.getTime())) {
        const end = new Date(start.getTime() + duration * 60000);
        end_datetime = toLocalIsoString(end);
      }

      if (form.id) {
        // UPDATE
        const payloadUpdate: any = {
          date: form.date,
          start_time: form.time,
          status: form.status,
          reason: form.reason,
          start_datetime,
          end_datetime,
        };
        if (duration) {
          payloadUpdate.duration_minutes = duration;
        }
        await updateAppointment(form.id, payloadUpdate);
      } else {
        // CREATE
        // Intentamos obtener clinic_id desde localStorage (current_clinic_id)
        let clinicIdNum: number | null = null;
        const storedClinicId = localStorage.getItem("current_clinic_id");
        if (storedClinicId) {
          const parsed = Number(storedClinicId);
          if (!Number.isNaN(parsed)) {
            clinicIdNum = parsed;
          }
        }

        const payload: AppointmentCreatePayload = {
          patient_id: Number(form.patient_id),
          doctor_id: Number(form.doctor_id),

          clinic_id: clinicIdNum ?? undefined,
          // consultorio_id: en futuro, si asociás el turno a un consultorio

          date: form.date,
          start_time: form.time,

          start_datetime,
          end_datetime,

          status: form.status,
          reason: form.reason || undefined,
        };

        await createAppointment(payload);
      }

      setForm({
        id: null,
        patient_id: "",
        doctor_id: "",
        date: "",
        time: "",
        durationMinutes: "30",
        status: "programado",
        reason: "",
      });
      setAvailableTimes([]);
      await loadData();
    } catch (err: any) {
      console.error(err);

      // Caso específico: no hay clínica seleccionada en el front
      if (err instanceof Error && err.message === "CLINIC_ID_MISSING") {
        alert(
          "Debes seleccionar una clínica antes de crear un turno.\n\n" +
            "Ingresá al módulo de Clínicas, elegí una clínica activa y volvé a intentar."
        );
        return;
      }

      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        alert(
          typeof err.response.data.detail === "string"
            ? err.response.data.detail
            : JSON.stringify(err.response.data.detail, null, 2)
        );
      } else {
        alert("Ocurrió un error al guardar el turno.");
      }
    }
  };

  const handleEdit = (appt: any) => {
    const dateStr: string = appt.date || "";

    let timeStr = "";
    if (appt.start_time) {
      const [hh, mm] = String(appt.start_time).split(":");
      timeStr = `${hh}:${mm}`;
    }

    let durationStr = "30";
    if (appt.date && appt.start_time && appt.end_time) {
      try {
        const start = new Date(`${appt.date}T${appt.start_time}`);
        const end = new Date(`${appt.date}T${appt.end_time}`);
        const diffMinutes = Math.round(
          (end.getTime() - start.getTime()) / 60000
        );
        if (!Number.isNaN(diffMinutes) && diffMinutes > 0) {
          durationStr = String(diffMinutes);
        }
      } catch (e) {
        console.warn("No se pudo calcular duración, usando 30 por defecto");
      }
    }

    setForm({
      id: appt.id,
      patient_id: String(appt.patient_id),
      doctor_id: String(appt.doctor_id),
      date: dateStr,
      time: timeStr,
      durationMinutes: durationStr,
      status: appt.status || "programado",
      reason: appt.reason || "",
    });
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("¿Seguro que deseas eliminar este turno?")) return;
    try {
      await deleteAppointment(id);
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const doctorsOptions = useMemo(
    () =>
      doctors.map((d) => ({
        id: d.id,
        label: d.user_full_name || d.name || `Médico #${d.id}`,
      })),
    [doctors]
  );

  const patientsOptions = useMemo(
    () =>
      patients.map((p) => ({
        id: p.id,
        label: `${p.first_name} ${p.last_name}`,
      })),
    [patients]
  );

  const doctorNameById = (id: number) => {
    const d = doctorsOptions.find((x) => x.id === id);
    return d ? d.label : `ID ${id}`;
  };

  const patientNameById = (id: number) => {
    const p = patientsOptions.find((x) => x.id === id);
    return p ? p.label : `ID ${id}`;
  };

  // -------- Filtro por médico --------
  const filteredAppointments = useMemo(() => {
    if (!selectedDoctorId) return appointments;
    const idNum = Number(selectedDoctorId);
    return appointments.filter((a) => a.doctor_id === idNum);
  }, [appointments, selectedDoctorId]);

  // -------- Lógica de calendario mensual --------
  const appointmentsByDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    filteredAppointments.forEach((appt) => {
      if (!appt.date) return;
      const dateStr = String(appt.date); // "YYYY-MM-DD"
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(appt);
    });
    return map;
  }, [filteredAppointments]);

  const startOfMonth = useMemo(
    () => new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1),
    [currentMonth]
  );
  const endOfMonth = useMemo(
    () => new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0),
    [currentMonth]
  );

  const calendarDays = useMemo(() => {
    const days: Date[] = [];
    const start = new Date(startOfMonth);
    const end = new Date(endOfMonth);

    // 0 = lunes (ajustando desde getDay de JS)
    const startDay = (start.getDay() + 6) % 7;
    for (let i = 0; i < startDay; i++) {
      days.push(
        new Date(
          start.getFullYear(),
          start.getMonth(),
          start.getDate() - (startDay - i)
        )
      );
    }

    let current = new Date(start);
    while (current <= end) {
      days.push(new Date(current));
      current = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1
      );
    }

    const extra = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= extra; i++) {
      days.push(
        new Date(end.getFullYear(), end.getMonth(), end.getDate() + i)
      );
    }

    return days;
  }, [startOfMonth, endOfMonth]);

  const handlePrevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
    );
  };

  const monthYearLabel = useMemo(() => {
    return currentMonth.toLocaleDateString("es-AR", {
      month: "long",
      year: "numeric",
    });
  }, [currentMonth]);

  // Texto de ayuda para la selección de hora (si no hay horarios)
  const noTimesHelpText = useMemo(() => {
    if (!form.doctor_id || !form.date) return "";
    const isLicenseDay = licenseDaysSet.has(form.date);
    const hasSchedule = doctorHasScheduleForDate(form.date);

    if (isLicenseDay) {
      return "El médico está de licencia ese día. Elegí otra fecha.";
    }
    if (!hasSchedule) {
      return "El médico no atiende ese día según su agenda. Elegí otra fecha.";
    }
    // Tiene agenda pero no hay horarios libres -> todo ocupado
    return "No hay horarios disponibles para ese día (agenda completa). Elegí otra fecha.";
  }, [form.doctor_id, form.date, licenseDaysSet, doctorHasScheduleForDate]);

  return (
    <>
      <Card
        title="Gestión de turnos"
        icon={<FaCalendarAlt />}
        subtitle="Cargá y administrá los turnos de la clínica"
      >
        {/* Filtros y cambio de vista */}
        <div className="form-grid" style={{ marginBottom: "1rem" }}>
          <div className="form-field">
            <label>Filtrar por médico</label>
            <select
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
            >
              <option value="">Todos</option>
              {doctorsOptions.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Vista</label>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                type="button"
                className={
                  "btn btn-secondary" +
                  (viewMode === "list" ? " btn-active" : "")
                }
                onClick={() => setViewMode("list")}
              >
                <FaList style={{ marginRight: 4 }} />
                Lista
              </button>
              <button
                type="button"
                className={
                  "btn btn-secondary" +
                  (viewMode === "calendar" ? " btn-active" : "")
                }
                onClick={() => setViewMode("calendar")}
              >
                <FaCalendarAlt style={{ marginRight: 4 }} />
                Calendario
              </button>
            </div>
          </div>
        </div>

        {/* Formulario alta / edición de turno */}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label>Paciente</label>
              <select
                value={form.patient_id}
                onChange={(e) => handleChange("patient_id", e.target.value)}
                required
              >
                <option value="">Seleccioná</option>
                {patientsOptions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Médico</label>
              <select
                value={form.doctor_id}
                onChange={(e) => handleChange("doctor_id", e.target.value)}
                required
              >
                <option value="">Seleccioná</option>
                {doctorsOptions.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Fecha</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => handleChange("date", e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Hora</label>
              {timesForSelect.length > 0 ? (
                <>
                  <select
                    value={form.time}
                    onChange={(e) => handleChange("time", e.target.value)}
                    required
                  >
                    <option value="">Seleccioná horario</option>
                    {timesForSelect.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                  <small className="hint">
                    Mostrando solo horarios libres para ese médico y fecha.
                  </small>
                </>
              ) : (
                form.doctor_id &&
                form.date && (
                  <small className="hint hint-error">
                    {noTimesHelpText}
                  </small>
                )
              )}
            </div>

            <div className="form-field">
              <label>Duración (minutos)</label>
              <input
                type="number"
                min={1}
                max={720}
                value={form.durationMinutes}
                onChange={(e) =>
                  handleChange("durationMinutes", e.target.value)
                }
              />
              <small className="hint">
                Se usa para calcular la hora de fin automáticamente.
              </small>
            </div>

            <div className="form-field">
              <label>Estado</label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
              >
                <option value="programado">Programado</option>
                <option value="confirmado">Confirmado</option>
                <option value="atendido">Atendido</option>
                <option value="cancelado">Cancelado</option>
                <option value="ausente">Ausente</option>
              </select>
            </div>
            <div className="form-field">
              <label>Motivo</label>
              <input
                value={form.reason}
                onChange={(e) => handleChange("reason", e.target.value)}
                placeholder="Motivo del turno"
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn" type="submit">
              <FaPlus />
              <span>{form.id ? "Actualizar turno" : "Guardar turno"}</span>
            </button>
          </div>
        </form>
      </Card>

      {/* Vista LISTA */}
      {viewMode === "list" && (
        <Card
          title="Listado de turnos"
          icon={<FaList />}
          subtitle={`Total: ${filteredAppointments.length} turno(s)`}
        >
          <div style={{ overflowX: "auto" }}>
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Paciente</th>
                  <th>Médico</th>
                  <th>Estado</th>
                  <th>Motivo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>
                      {a.date && formatDateFromIso(String(a.date))}
                    </td>
                    <td>
                      {a.date && a.start_time
                        ? formatTimeFromIso(
                            `${String(a.date)}T${String(a.start_time)}`
                          )
                        : ""}
                    </td>
                    <td>{patientNameById(a.patient_id)}</td>
                    <td>{doctorNameById(a.doctor_id)}</td>
                    <td>{a.status}</td>
                    <td>{a.reason}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => handleEdit(a)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(a.id)}
                        style={{ marginLeft: "0.3rem" }}
                      >
                        Borrar
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredAppointments.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      style={{ fontSize: "0.8rem", padding: "0.6rem" }}
                    >
                      No hay turnos para el filtro seleccionado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Vista CALENDARIO */}
      {viewMode === "calendar" && (
        <Card
          title="Calendario de turnos"
          icon={<FaCalendarAlt />}
          subtitle={monthYearLabel}
        >
          <div className="calendar-toolbar">
            <button
              type="button"
              className="btn btn-secondary subtle"
              onClick={handlePrevMonth}
            >
              ← Mes anterior
            </button>
            <div className="calendar-toolbar-current">{monthYearLabel}</div>
            <button
              type="button"
              className="btn btn-secondary subtle"
              onClick={handleNextMonth}
            >
              Mes siguiente →
            </button>
          </div>

          <div className="calendar-grid">
            <div className="calendar-header">Lun</div>
            <div className="calendar-header">Mar</div>
            <div className="calendar-header">Mié</div>
            <div className="calendar-header">Jue</div>
            <div className="calendar-header">Vie</div>
            <div className="calendar-header">Sáb</div>
            <div className="calendar-header">Dom</div>

            {calendarDays.map((day, idx) => {
              const yyyy = day.getFullYear();
              const mm = String(day.getMonth() + 1).padStart(2, "0");
              const dd = String(day.getDate()).padStart(2, "0");
              const keyDate = `${yyyy}-${mm}-${dd}`;

              const inCurrentMonth =
                day.getMonth() === currentMonth.getMonth() &&
                day.getFullYear() === currentMonth.getFullYear();

              const isToday = keyDate === todayStr;

              const dayAppointments = appointmentsByDate[keyDate] || [];
              const dayLicenses = doctorLicensesByDate[keyDate] || [];
              const hasLicense = dayLicenses.length > 0;

              // Agenda para ese día (según weekday estilo Python)
              const pythonWeekday = (day.getDay() + 6) % 7;
              const info = weekdayScheduleInfo[pythonWeekday];

              let scheduleClass = "";
              if (!hasLicense) {
                if (info) {
                  if (info.totalMinutes >= FULL_DAY_MINUTES) {
                    scheduleClass = "calendar-cell-schedule-full"; // verde
                  } else {
                    scheduleClass = "calendar-cell-schedule-partial"; // celeste
                  }
                } else {
                  scheduleClass = "calendar-cell-schedule-none"; // rojo (no atiende)
                }
              }

              const cellClasses = [
                "calendar-cell",
                !inCurrentMonth ? "calendar-cell-outside" : "",
                isToday ? "calendar-cell-today" : "",
                scheduleClass,
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div key={`${keyDate}-${idx}`} className={cellClasses}>
                  <div className="calendar-day-number">{day.getDate()}</div>

                  <div className="calendar-appointments">
                    {/* Turnos */}
                    {dayAppointments.map((appt: any) => (
                      <div
                        key={appt.id}
                        className={
                          "calendar-appointment-chip status-" +
                          (appt.status || "programado")
                        }
                      >
                        <div className="calendar-appointment-time">
                          {appt.date && appt.start_time
                            ? formatTimeFromIso(
                                `${String(appt.date)}T${String(appt.start_time)}`
                              )
                            : ""}
                        </div>
                        <div className="calendar-appointment-text">
                          <span className="calendar-appointment-patient">
                            <FaUserInjured style={{ marginRight: 4 }} />
                            {patientNameById(appt.patient_id)}
                          </span>
                          <span className="calendar-appointment-doctor">
                            <FaUserMd style={{ marginRight: 4 }} />
                            {doctorNameById(appt.doctor_id)}
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Licencia del médico: box naranja */}
                    {hasLicense && (
                      <div className="calendar-license-chip">
                        <div className="calendar-license-title">Licencia</div>
                        <div className="calendar-license-subtitle">
                          Médico de licencia
                        </div>
                      </div>
                    )}

                    {/* Texto "Sin turnos" solo si no hay turnos ni licencia */}
                    {dayAppointments.length === 0 && !hasLicense && (
                      <div className="calendar-appointment-empty">
                        Sin turnos
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </>
  );
}

export default AppointmentsPage;