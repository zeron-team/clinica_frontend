// clinica-frontend/src/api/client.ts

import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000",
});

// ==============================
// Helpers de autenticación
// ==============================

// Lee el token desde localStorage (soporta varias claves posibles)
const getStoredToken = () => {
  return (
    localStorage.getItem("clinica_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("access_token") ||
    localStorage.getItem("accessToken") ||
    null
  );
};

// Setea / limpia el token de forma consistente
export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem("clinica_token", token);
  } else {
    localStorage.removeItem("clinica_token");
    localStorage.removeItem("token");
    localStorage.removeItem("access_token");
    localStorage.removeItem("accessToken");
  }
};

// ==============================
// Helper: clínica actual
// ==============================

export const getCurrentClinicId = (): number | null => {
  // Probamos varias claves posibles
  const keys = [
    "current_clinic_id",
    "clinic_id",
    "selectedClinicId",
    "currentClinic",
    "selected_clinic",
  ];

  for (const key of keys) {
    const raw = localStorage.getItem(key);
    if (!raw) continue;

    // Si es un JSON de tipo { id: X, ... }
    if (raw.trim().startsWith("{")) {
      try {
        const obj = JSON.parse(raw);
        if (obj && typeof obj.id === "number") {
          return obj.id;
        }
        if (obj && typeof obj.clinic_id === "number") {
          return obj.clinic_id;
        }
      } catch {
        // ignoramos errores de parseo
      }
    }

    const n = Number(raw);
    if (!Number.isNaN(n)) {
      return n;
    }
  }

  return null;
};

// ==============================
// Interceptor: inyectar token y clinic_id
// ==============================

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Header / query param para multi-clínica (si está en localStorage)
  const clinicId = getCurrentClinicId();
  if (clinicId != null) {
    config.headers = config.headers || {};
    const headers = config.headers as any;

    headers["X-Clinic-Id"] = String(clinicId);
    headers["X-Clinic-ID"] = String(clinicId);
    headers["x-clinic-id"] = String(clinicId);

    if (config.params) {
      if (typeof config.params === "object") {
        config.params = {
          ...(config.params as any),
          clinic_id: clinicId,
        };
      }
    } else {
      config.params = { clinic_id: clinicId };
    }
  }

  return config;
});

// ==============================
// Auth
// ==============================

export interface LoginResponse {
  access_token?: string;
  token?: string;
  token_type?: string;
  clinic_id?: number;
  clinic?: { id?: number; [key: string]: any };
  [key: string]: any;
}

export const loginRequest = async (
  username: string,
  password: string
): Promise<LoginResponse> => {
  const res = await api.post("/auth/login", { username, password });
  const data: LoginResponse = res.data;

  // Soporta respuesta como {access_token, token_type} o {token, ...}
  const token = data.access_token || data.token;
  if (token) {
    setAuthToken(token);
  }

  // Si el backend ya devuelve clinic_id en el login, lo usamos:
  if (typeof data.clinic_id === "number") {
    localStorage.setItem("current_clinic_id", String(data.clinic_id));
  }
  if (data.clinic && typeof data.clinic.id === "number") {
    localStorage.setItem("current_clinic_id", String(data.clinic.id));
  }

  return data;
};

// ==============================
// Pacientes
// ==============================

export const fetchPatients = async () => {
  const res = await api.get("/patients/");
  return res.data;
};

export const createPatient = async (payload: any) => {
  const res = await api.post("/patients/", payload);
  return res.data;
};

export const updatePatient = async (id: number | string, payload: any) => {
  const res = await api.put(`/patients/${id}`, payload);
  return res.data;
};

export const deletePatient = async (id: number | string) => {
  await api.delete(`/patients/${id}`);
};

// ==============================
// Médicos
// ==============================

export const fetchDoctors = async () => {
  const res = await api.get("/doctors/");
  return res.data;
};

export const createDoctor = async (payload: any) => {
  const res = await api.post("/doctors/", payload);
  return res.data;
};

export const updateDoctor = async (id: number | string, payload: any) => {
  const res = await api.put(`/doctors/${id}`, payload);
  return res.data;
};

export const deleteDoctor = async (id: number | string) => {
  await api.delete(`/doctors/${id}`);
};

export async function fetchDoctorAvailability(
  doctorId: number,
  date: string
): Promise<string[]> {
  const res = await api.get(`/doctors/${doctorId}/availability`, {
    params: { day: date },
  });
  return res.data;
}

// ==============================
// Turnos
// ==============================

export interface AppointmentCreatePayload {
  doctor_id: number;
  patient_id: number;

  clinic_id?: number | null;
  consultorio_id?: number | null;

  // campos que el backend Pydantic sigue marcando como requeridos
  date: string; // "YYYY-MM-DD"
  start_time: string; // "HH:MM" (o "HH:MM:SS")

  // rangos de fecha/hora completos para lógica de solapamiento, etc.
  start_datetime: string; // "YYYY-MM-DDTHH:MM:SS"
  end_datetime: string; // "YYYY-MM-DDTHH:MM:SS"

  status?: string;
  reason?: string | null;
}

export const fetchAppointments = async () => {
  const res = await api.get("/appointments/");
  return res.data;
};

export const createAppointment = async (
  payload: AppointmentCreatePayload
) => {
  // Tomamos clinic_id sólo desde localStorage (si existe).
  // Si no existe, dejamos que el backend lo resuelva
  // según las clínicas asociadas al usuario o, si es superadmin,
  // según las clínicas existentes en la base.
  const clinicId = getCurrentClinicId();

  const finalPayload: AppointmentCreatePayload = {
    ...payload,
    clinic_id: clinicId ?? undefined,
  };

  console.debug("[createAppointment] Payload enviado:", finalPayload);

  const res = await api.post("/appointments/", finalPayload);
  return res.data;
};

export const updateAppointment = async (
  id: number | string,
  payload: any
) => {
  const res = await api.put(`/appointments/${id}`, payload);
  return res.data;
};

export const deleteAppointment = async (id: number | string) => {
  await api.delete(`/appointments/${id}`);
};

// ==============================
// Licencias médicas (calendario)
// ==============================

export interface DoctorLicenseCalendar {
  id: number;
  start_date: string; // "YYYY-MM-DD"
  end_date: string | null;
}

export const fetchDoctorLicensesForCalendar = async (
  doctorId: number
): Promise<DoctorLicenseCalendar[]> => {
  const res = await api.get(`/appointments/doctor/${doctorId}/licenses`);
  return res.data;
};

// ==============================
// Facturación
// ==============================

export const fetchServices = async () => {
  const res = await api.get("/billing/services");
  return res.data;
};

export const createService = async (payload: any) => {
  const res = await api.post("/billing/services", payload);
  return res.data;
};

export const updateService = async (
  id: number | string,
  payload: any
) => {
  const res = await api.put(`/billing/services/${id}`, payload);
  return res.data;
};

export const deleteService = async (id: number | string) => {
  await api.delete(`/billing/services/${id}`);
};

export const fetchInvoices = async () => {
  const res = await api.get("/billing/invoices");
  return res.data;
};

export const createInvoice = async (payload: any) => {
  const res = await api.post("/billing/invoices", payload);
  return res.data;
};

export const updateInvoice = async (
  id: number | string,
  payload: any
) => {
  const res = await api.put(`/billing/invoices/${id}`, payload);
  return res.data;
};

export const deleteInvoice = async (id: number | string) => {
  await api.delete(`/billing/invoices/${id}`);
};

// ==============================
// Historia Clínica
// ==============================

export const getHistoriaClinica = async (patientId: number | string) => {
  const res = await api.get(`/hce/${patientId}`);
  return res.data;
};

export const addEvolucion = async (
  patientId: number | string,
  payload: any
) => {
  const res = await api.post(`/hce/${patientId}/evoluciones`, payload);
  return res.data;
};

// ==============================
// Usuarios (administración)
// ==============================

export const fetchUsers = async () => {
  const res = await api.get("/users/");
  return res.data;
};

export const createUser = async (payload: any) => {
  const res = await api.post("/users/", payload);
  return res.data;
};

export const deleteUser = async (id: number | string) => {
  await api.delete(`/users/${id}`);
};

// ==============================
// Usuarios por roles
// ==============================

export const fetchUsersByRoles = async (roles: string[]) => {
  const params = new URLSearchParams();
  roles.forEach((r) => params.append("roles", r));
  const res = await api.get(`/users/?${params.toString()}`);
  return res.data;
};

export const fetchMedicalUsers = async () => {
  return fetchUsersByRoles(["medico", "enfermero", "auxiliar"]);
};

// ==============================
// Consultorios
// ==============================

export const fetchConsultorios = async () => {
  const res = await api.get("/consultorios/");
  return res.data;
};

export const createConsultorio = async (payload: any) => {
  const res = await api.post("/consultorios/", payload);
  return res.data;
};

export const updateConsultorio = async (
  id: number | string,
  payload: any
) => {
  const res = await api.put(`/consultorios/${id}`, payload);
  return res.data;
};

export const deleteConsultorio = async (id: number | string) => {
  await api.delete(`/consultorios/${id}`);
};

// ==============================
// Consultorios - Equipamiento
// ==============================

export const fetchConsultorioEquipment = async (
  consultorioId: number | string
) => {
  const res = await api.get(`/consultorios/${consultorioId}/equipment`);
  return res.data;
};

export const createConsultorioEquipment = async (
  consultorioId: number | string,
  payload: any
) => {
  const res = await api.post(
    `/consultorios/${consultorioId}/equipment`,
    payload
  );
  return res.data;
};

export const updateConsultorioEquipment = async (
  consultorioId: number | string,
  equipmentId: number | string,
  payload: any
) => {
  const res = await api.put(
    `/consultorios/${consultorioId}/equipment/${equipmentId}`,
    payload
  );
  return res.data;
};

export const deleteConsultorioEquipment = async (
  consultorioId: number | string,
  equipmentId: number | string
) => {
  await api.delete(`/consultorios/${consultorioId}/equipment/${equipmentId}`);
};

// ==============================
// Agenda de médicos
// ==============================

export interface DoctorScheduleBlock {
  weekday: number; // 0..6 (lun..dom)
  start_time: string; // "09:00"
  end_time: string; // "13:00"
  is_active: boolean;
}

export interface DoctorScheduleResponse extends DoctorScheduleBlock {
  id: number;
}

export async function fetchDoctorSchedule(
  doctorId: number
): Promise<DoctorScheduleResponse[]> {
  const res = await api.get(`/doctors/${doctorId}/schedule`);
  return res.data;
}

export async function updateDoctorSchedule(
  doctorId: number,
  blocks: DoctorScheduleBlock[]
): Promise<DoctorScheduleResponse[]> {
  const payload = { blocks };
  const res = await api.put(`/doctors/${doctorId}/schedule`, payload);
  return res.data;
}

// ==============================
// Stock - Insumos
// ==============================

export const fetchSupplies = async () => {
  const res = await api.get("/supplies/");
  return res.data;
};

export const createSupply = async (payload: any) => {
  const res = await api.post("/supplies/", payload);
  return res.data;
};

export const addSupplyStock = async (
  id: number,
  quantity: number,
  note?: string
) => {
  const res = await api.post(`/supplies/${id}/add-stock`, { quantity, note });
  return res.data;
};

export const consumeSupplyStock = async (
  id: number,
  quantity: number,
  note?: string
) => {
  const res = await api.post(`/supplies/${id}/consume`, { quantity, note });
  return res.data;
};

// -------------------------------------------------------------------
// CLÍNICAS
// -------------------------------------------------------------------

export async function fetchClinics() {
  const res = await api.get("/clinics/");
  return res.data;
}

export interface ClinicPayload {
  name: string;
  address?: string;
  city?: string;
  phone?: string;
  email?: string;
}

export async function createClinic(payload: ClinicPayload) {
  const res = await api.post("/clinics/", payload);
  return res.data;
}

export async function deleteClinic(id: number) {
  await api.delete(`/clinics/${id}`);
}

export default api;