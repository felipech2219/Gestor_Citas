import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import {
  getAppointments,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  changeAppointmentStatus,
  checkAppointmentAvailability,
  getEmployeeSchedule,
} from "../services/appointmentsService";
import { getServices } from "../services/servicesService";
import { getExtras } from "../services/extrasService";
import { getEmployees } from "../services/employeesService";
import { getClients } from "../services/clientsService";
import { getAppointmentStatuses } from "../services/appointmentStatusesService";
import { getSchedules } from "../services/schedulesService";
import { getRestrictions } from "../services/restrictionsService";
import DataStatus from "../components/common/DataStatus";
import RequiredMark from "../components/common/RequiredMark";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  PlusCircle,
  Clock,
  DollarSign,
  User,
  Dumbbell,
  CheckCircle2,
  AlertCircle,
  Eye,
  Pencil,
  XCircle,
  RefreshCw,
} from "lucide-react";

// Función utilitaria para sumar minutos a una hora HH:mm
function calculateEndTime(startTime, durationMinutes) {
  if (!startTime || !durationMinutes) return "";
  const [hours, minutes] = startTime.split(":").map(Number);
  const totalMin = hours * 60 + minutes + Number(durationMinutes);
  const endH = Math.floor(totalMin / 60) % 24;
  const endM = totalMin % 60;
  return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
}

// Obtener día de la semana (1 = Lunes ... 7 = Domingo) de forma agnóstica a zona horaria
function getWeekDayNumber(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, d));
  const day = utcDate.getUTCDay();
  return day === 0 ? 7 : day;
}

function getTodayLocalDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

// Genera slots de tiempo cada 30 minutos entre start y end
function generateTimeSlots(startHHmm, endHHmm) {
  const slots = [];
  if (!startHHmm || !endHHmm) return slots;
  const [sh, sm] = startHHmm.split(":").map(Number);
  const [eh, em] = endHHmm.split(":").map(Number);
  let cur = sh * 60 + sm;
  const end = eh * 60 + em;

  while (cur < end) {
    const h = Math.floor(cur / 60);
    const m = cur % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    cur += 30;
  }
  return slots;
}

function getAppointmentDate(appointment) {
  const value = appointment.fecha || appointment.date || appointment.fechaHora;
  return value ? String(value).split("T")[0] : "";
}

function getAppointmentTime(appointment, key) {
  const value = appointment[key] || appointment[key === "horaInicio" ? "hora" : "horaFin"] || "";
  return String(value).substring(0, 5);
}

function isCanceledAppointment(appointment) {
  const status = appointment.estadoCita || appointment.estado || appointment.status || {};
  const name = typeof status === "string" ? status : status.nombre || status.name || "";
  return name.toLowerCase() === "cancelada" || name.toLowerCase() === "cancelled";
}

function getEmployeeOptionLabel(employee) {
  const user = employee.usuario || {};
  const firstName = user.nombre || employee.nombre || employee.name;
  const lastName = [user.primerApellido, user.segundoApellido].filter(Boolean).join(" ") || employee.apellido || employee.lastname || employee.apellidos;
  const fullName = [firstName, lastName].filter(Boolean).join(" ");
  const specialty = typeof employee.especialidad === "object"
    ? employee.especialidad?.nombre
    : employee.especialidad;
  return `${fullName || `Entrenador #${employee.id || employee._id}`}${specialty ? ` (${specialty})` : ""}`;
}

function Appointments() {
  const { user, hasRole } = useAuth();
  const isAdmin = hasRole(["Administrador"]);
  const isTrainer = hasRole(["Entrenador", "Empleado"]);
  const canManage = hasRole(["Administrador", "Cliente"]);

  const [appointments, setAppointments] = useState([]);
  const [availabilityAppointments, setAvailabilityAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [extras, setExtras] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [clients, setClients] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [restrictions, setRestrictions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [appointmentDateFilter, setAppointmentDateFilter] = useState("");

  // Modales
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [cancelingAppointment, setCancelingAppointment] = useState(null);
  const [statusAppointment, setStatusAppointment] = useState(null);

  // Estados de retroalimentación
  const [cancelReason, setCancelReason] = useState("");
  const [newStatusId, setNewStatusId] = useState("");
  const [formError, setFormError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Formulario Crear
  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    watch: watchCreate,
    reset: resetCreate,
    formState: { errors: errorsCreate },
  } = useForm({
    defaultValues: {
      clienteId: "",
      servicioId: "",
      empleadoId: "",
      fecha: "",
      horaInicio: "",
      observaciones: "",
      adicionales: [],
    },
  });

  // Formulario Editar
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    watch: watchEdit,
    reset: resetEdit,
    formState: { errors: errorsEdit },
  } = useForm();

  // Watchers para Crear
  const createServicioId = watchCreate("servicioId");
  const createClienteId = watchCreate("clienteId");
  const createEmpleadoId = watchCreate("empleadoId");
  const createFecha = watchCreate("fecha");
  const createAdicionales = watchCreate("adicionales") || [];
  const createHoraInicio = watchCreate("horaInicio");

  // Watchers para Editar
  const editServicioId = watchEdit("servicioId");
  const editClienteId = watchEdit("clienteId");
  const editEmpleadoId = watchEdit("empleadoId");
  const editFecha = watchEdit("fecha");
  const editAdicionales = watchEdit("adicionales") || [];
  const editHoraInicio = watchEdit("horaInicio");

  const completionStatus = statuses.find((status) => status.nombre?.toLowerCase() === "completada") ||
    statuses.find((status) => status.nombre?.toLowerCase() === "finalizada");
  const changeableStatuses = [
    statuses.find((status) => status.nombre?.toLowerCase() === "pendiente"),
    statuses.find((status) => status.nombre?.toLowerCase() === "confirmada"),
    completionStatus,
    statuses.find((status) => status.nombre?.toLowerCase() === "cancelada"),
  ].filter(Boolean);

  // Cálculos automáticos para Crear
  const createServiceObj = useMemo(() => {
    return services.find((s) => String(s.id || s._id) === String(createServicioId));
  }, [services, createServicioId]);

  const createExtrasObjs = useMemo(() => {
    const ids = Array.isArray(createAdicionales) ? createAdicionales : [createAdicionales];
    return extras.filter((ex) => ids.map(String).includes(String(ex.id || ex._id)));
  }, [extras, createAdicionales]);

  const { totalCost: createCost, totalDuration: createDuration } = useMemo(() => {
    let cost = 0;
    let duration = 0;
    if (createServiceObj) {
      cost += Number(createServiceObj.precioBase ?? createServiceObj.precio ?? createServiceObj.price ?? 0);
      duration += Number(createServiceObj.duracionMinutos ?? createServiceObj.duracion ?? createServiceObj.duration ?? 0);
    }
    createExtrasObjs.forEach((ex) => {
      cost += Number(ex.precio ?? ex.price ?? 0);
    });
    return { totalCost: cost, totalDuration: duration };
  }, [createServiceObj, createExtrasObjs]);

  const createHoraFin = useMemo(() => {
    return calculateEndTime(createHoraInicio, createDuration);
  }, [createHoraInicio, createDuration]);

  // Cálculos automáticos para Editar
  const editServiceObj = useMemo(() => {
    return services.find((s) => String(s.id || s._id) === String(editServicioId));
  }, [services, editServicioId]);

  const editExtrasObjs = useMemo(() => {
    const ids = Array.isArray(editAdicionales) ? editAdicionales : [editAdicionales];
    return extras.filter((ex) => ids.map(String).includes(String(ex.id || ex._id)));
  }, [extras, editAdicionales]);

  const { totalCost: editCost, totalDuration: editDuration } = useMemo(() => {
    let cost = 0;
    let duration = 0;
    if (editServiceObj) {
      cost += Number(editServiceObj.precioBase ?? editServiceObj.precio ?? editServiceObj.price ?? 0);
      duration += Number(editServiceObj.duracionMinutos ?? editServiceObj.duracion ?? editServiceObj.duration ?? 0);
    }
    editExtrasObjs.forEach((ex) => {
      cost += Number(ex.precio ?? ex.price ?? 0);
    });
    return { totalCost: cost, totalDuration: duration };
  }, [editServiceObj, editExtrasObjs]);

  const editHoraFin = useMemo(() => {
    return calculateEndTime(editHoraInicio, editDuration);
  }, [editHoraInicio, editDuration]);

  // Helper de cálculo de disponibilidad basado en horarios de atención, restricciones y citas de la API
  const computeAvailableSlots = useCallback(
    (fecha, empleadoId, duracionMinutos, excludeCitaId = null) => {
      if (!fecha || !empleadoId || !duracionMinutos) return [];

      const dayNum = getWeekDayNumber(fecha);
      // 1. Filtrar horarios de atención activos para este día de la semana
      const daySchedules = schedules.filter((s) => {
        const dId = s.diaSemana?.numeroOrden ?? s.diaSemanaId;
        const isActive = s.activo !== false;
        return isActive && Number(dId) === Number(dayNum);
      });

      if (daySchedules.length === 0) {
        return [];
      }

      // 2. Filtrar restricciones activas que apliquen (generales o específicas del entrenador)
      const dateRestrictions = restrictions.filter((r) => {
        const rFecha = r.fecha ? r.fecha.split("T")[0] : "";
        const isActive = r.activo !== false;
        const matchesDate = rFecha === fecha;
        const matchesEmp = !r.empleadoId || Number(r.empleadoId) === Number(empleadoId);
        return isActive && matchesDate && matchesEmp;
      });

      // Si hay una restricción de todo el día, no hay disponibilidad
      if (dateRestrictions.some((r) => r.todoElDia)) {
        return [];
      }

      // 3. Filtrar citas existentes del empleado en esa fecha que bloqueen disponibilidad
      const dateAppointments = availabilityAppointments.filter((apt) => {
        const aptId = apt.id || apt._id;
        if (excludeCitaId && Number(aptId) === Number(excludeCitaId)) return false;
        const aptEmpId = apt.empleadoId || apt.empleado?.id || apt.entrenadorId || apt.entrenador?.id;
        const aptFecha = getAppointmentDate(apt);
        const bloquea = !isCanceledAppointment(apt);
        return Number(aptEmpId) === Number(empleadoId) && aptFecha === fecha && bloquea;
      });

      // 4. Evaluar cada slot posible según los rangos de atención del establecimiento
      const validSlots = [];

      daySchedules.forEach((sch) => {
        const startH = sch.horaInicio?.substring(0, 5) || "08:00";
        const endH = sch.horaFin?.substring(0, 5) || "18:00";
        const candidateSlots = generateTimeSlots(startH, endH);

        candidateSlots.forEach((slotStart) => {
          const slotEnd = calculateEndTime(slotStart, duracionMinutos);
          if (!slotEnd) return;

          // Validar que no sobrepase el cierre del horario de atención
          if (slotEnd > endH) return;

          // Validar contra restricciones
          const overlapsRestriction = dateRestrictions.some((restr) => {
            if (!restr.horaInicio || !restr.horaFin) return false;
            const rStart = restr.horaInicio.substring(0, 5);
            const rEnd = restr.horaFin.substring(0, 5);
            return slotStart < rEnd && slotEnd > rStart;
          });
          if (overlapsRestriction) return;

          // Validar contra citas existentes del entrenador
          const overlapsAppointment = dateAppointments.some((apt) => {
            const aStart = getAppointmentTime(apt, "horaInicio");
            const aEnd = getAppointmentTime(apt, "horaFin");
            return slotStart < aEnd && slotEnd > aStart;
          });
          if (overlapsAppointment) return;

          validSlots.push(slotStart);
        });
      });

      return Array.from(new Set(validSlots)).sort();
    },
    [schedules, restrictions, availabilityAppointments]
  );

  // Slots disponibles para el formulario Crear
  const createAvailableSlots = useMemo(() => {
    return computeAvailableSlots(createFecha, createEmpleadoId, createDuration);
  }, [computeAvailableSlots, createFecha, createEmpleadoId, createDuration]);

  const createAvailabilityMessage = useMemo(() => {
    if (!createFecha || !createEmpleadoId || createAvailableSlots.length > 0) return "";
    const dayNumber = getWeekDayNumber(createFecha);
    const hasSchedule = schedules.some((schedule) => {
      const scheduleDay = schedule.diaSemana?.numeroOrden ?? schedule.diaSemanaId;
      return schedule.activo !== false && Number(scheduleDay) === Number(dayNumber);
    });
    if (!hasSchedule) return "No hay horarios de atención configurados para el día seleccionado.";
    const hasAllDayRestriction = restrictions.some((restriction) => {
      const restrictionDate = restriction.fecha ? restriction.fecha.split("T")[0] : "";
      const restrictionEmployeeId = restriction.empleadoId || restriction.empleado?.id;
      const appliesToEmployee = !restrictionEmployeeId || Number(restrictionEmployeeId) === Number(createEmpleadoId);
      return restriction.activo !== false && restrictionDate === createFecha && appliesToEmployee && restriction.todoElDia;
    });
    if (hasAllDayRestriction) return "El entrenador tiene una restricción de día completo en esta fecha.";
    return "No hay espacios disponibles para la duración del servicio en esta fecha.";
  }, [createFecha, createEmpleadoId, createAvailableSlots, schedules, restrictions]);

  // Slots disponibles para el formulario Editar
  const editAvailableSlots = useMemo(() => {
    const aptId = editingAppointment?.id || editingAppointment?._id;
    return computeAvailableSlots(editFecha, editEmpleadoId, editDuration, aptId);
  }, [computeAvailableSlots, editFecha, editEmpleadoId, editDuration, editingAppointment]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [appRes, servRes, extRes, empRes, cliRes, statusRes, schedRes, restrRes] = await Promise.all([
        getAppointments().catch(() => []),
        getServices().catch(() => []),
        getExtras().catch(() => []),
        getEmployees().catch(() => []),
        getClients().catch(() => []),
        getAppointmentStatuses().catch(() => []),
        getSchedules().catch(() => []),
        getRestrictions().catch(() => []),
      ]);

      const appointmentItems = Array.isArray(appRes) ? appRes : appRes?.data || [];
      setAvailabilityAppointments(appointmentItems);
      const employeeItems = Array.isArray(empRes) ? empRes : empRes?.data || [];
      const ownEmployee = employeeItems.find((employee) =>
        String(employee.usuarioId || employee.usuario?.id || "") === String(user?.id || "")
      );
      const ownEmployeeId = user?.empleadoId || user?.empleado?.id || ownEmployee?.id;
      const visibleAppointments = isAdmin
        ? appointmentItems
        : hasRole(["Cliente"])
        ? appointmentItems.filter((appointment) => String(appointment.clienteId || appointment.cliente?.id || "") === String(user?.id || ""))
        : hasRole(["Entrenador", "Empleado"]) && ownEmployeeId
        ? appointmentItems.filter((appointment) => String(appointment.empleadoId || appointment.empleado?.id || "") === String(ownEmployeeId))
        : [];
      setAppointments(visibleAppointments);
      setServices(Array.isArray(servRes) ? servRes : servRes?.data || []);
      setExtras(Array.isArray(extRes) ? extRes : extRes?.data || []);
      setEmployees(employeeItems);
      const clientItems = Array.isArray(cliRes) ? cliRes : cliRes?.data || [];
      setClients(isAdmin ? clientItems : hasRole(["Cliente"]) && user?.id ? [user] : []);
      setStatuses(Array.isArray(statusRes) ? statusRes : statusRes?.data || []);
      setSchedules(Array.isArray(schedRes) ? schedRes : schedRes?.data || []);
      setRestrictions(Array.isArray(restrRes) ? restrRes : restrRes?.data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar las citas");
    } finally {
      setLoading(false);
    }
  }, [hasRole, isAdmin, user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onSubmitCreate = async (data) => {
    setIsSubmitting(true);
    setFormError(null);

    try {
      const targetDuration = createDuration || 60;
      const calculatedEnd = createHoraFin || calculateEndTime(data.horaInicio, targetDuration);

      const hasLocalConflict = availabilityAppointments.some((appointment) => {
        const employeeId = appointment.empleadoId || appointment.empleado?.id || appointment.entrenadorId || appointment.entrenador?.id;
        if (Number(employeeId) !== Number(data.empleadoId) || getAppointmentDate(appointment) !== data.fecha || isCanceledAppointment(appointment)) return false;
        const start = getAppointmentTime(appointment, "horaInicio");
        const end = getAppointmentTime(appointment, "horaFin") || calculateEndTime(start, appointment.duracionMinutos || 0);
        return start && end && data.horaInicio < end && calculatedEnd > start;
      });
      if (hasLocalConflict) {
        setFormError("El entrenador ya tiene una cita que se cruza con ese horario. Selecciona otro espacio.");
        return;
      }

      // 1. Validar disponibilidad con endpoint de la API
      const availCheck = await checkAppointmentAvailability({
        empleadoId: Number(data.empleadoId),
        servicioId: Number(data.servicioId),
        fecha: data.fecha,
        horaInicio: data.horaInicio,
        horaFin: calculatedEnd,
      });

      if (availCheck && availCheck.disponible === false) {
        setFormError(availCheck.motivo || "El horario seleccionado no se encuentra disponible");
        setIsSubmitting(false);
        return;
      }

      const selectedClient = clients.find(
        (c) => String(c.id || c._id) === String(data.clienteId)
      );
      const clientDisplayName =
        selectedClient?.nombre ||
        selectedClient?.name ||
        `Cliente #${data.clienteId}`;

      const rawAdicionales = Array.isArray(data.adicionales) ? data.adicionales : [data.adicionales].filter(Boolean);
      const adicionalIds = rawAdicionales.map(Number).filter((n) => !isNaN(n));

      const defaultStatusId = statuses[0]?.id || 1;
      const creatorId = user?.id || Number(data.clienteId) || 1;

      const payload = {
        clienteId: Number(data.clienteId),
        empleadoId: Number(data.empleadoId),
        servicioId: Number(data.servicioId),
        estadoCitaId: defaultStatusId,
        creadoPorUsuarioId: creatorId,
        fecha: data.fecha,
        horaInicio: data.horaInicio,
        horaFin: calculatedEnd,
        duracionMinutos: targetDuration,
        precioServicio: Number(createServiceObj?.precioBase ?? createServiceObj?.precio ?? createServiceObj?.price ?? 0),
        costoAdicionales: createCost - Number(createServiceObj?.precioBase ?? createServiceObj?.precio ?? createServiceObj?.price ?? 0),
        costoTotal: createCost,
        observaciones: data.observaciones?.trim() || null,
        adicionalIds,
      };

      await createAppointment(payload);
      setNotification(`Cita programada con éxito para ${clientDisplayName}.`);
      resetCreate();
      setIsCreateOpen(false);
      await fetchData();
    } catch (err) {
      setFormError(err.message || "Error al registrar la cita");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (apt) => {
    setEditingAppointment(apt);
    setFormError(null);

    const cId = apt.clienteId || apt.cliente?.id || "";
    const sId = apt.servicioId || apt.servicio?.id || "";
    const eId = apt.empleadoId || apt.empleado?.id || "";
    const fFecha = apt.fecha ? apt.fecha.split("T")[0] : "";
    const hInicio = apt.horaInicio || apt.hora || "";
    const obs = apt.observaciones || "";

    const selectedAds = Array.isArray(apt.adicionales)
      ? apt.adicionales.map((a) => String(a.id || a._id))
      : Array.isArray(apt.adicionalIds)
      ? apt.adicionalIds.map(String)
      : [];

    resetEdit({
      clienteId: String(cId),
      servicioId: String(sId),
      empleadoId: String(eId),
      fecha: fFecha,
      horaInicio: hInicio,
      observaciones: obs,
      adicionales: selectedAds,
    });
  };

  const onSubmitEdit = async (data) => {
    if (!editingAppointment) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const targetId = editingAppointment.id || editingAppointment._id;
      const durMin = editDuration || editingAppointment.duracionMinutos || 60;
      const hFin = editHoraFin || calculateEndTime(data.horaInicio, durMin);

      const hasLocalConflict = availabilityAppointments.some((appointment) => {
        const appointmentId = appointment.id || appointment._id;
        if (String(appointmentId) === String(targetId)) return false;
        const employeeId = appointment.empleadoId || appointment.empleado?.id || appointment.entrenadorId || appointment.entrenador?.id;
        if (Number(employeeId) !== Number(data.empleadoId) || getAppointmentDate(appointment) !== data.fecha || isCanceledAppointment(appointment)) return false;
        const start = getAppointmentTime(appointment, "horaInicio");
        const end = getAppointmentTime(appointment, "horaFin") || calculateEndTime(start, appointment.duracionMinutos || 0);
        return start && end && data.horaInicio < end && hFin > start;
      });
      if (hasLocalConflict) {
        setFormError("El entrenador ya tiene una cita que se cruza con ese horario. Selecciona otro espacio.");
        return;
      }

      // 1. Validar disponibilidad con endpoint de la API excluyendo la cita actual
      const availCheck = await checkAppointmentAvailability({
        empleadoId: Number(data.empleadoId),
        servicioId: Number(data.servicioId),
        fecha: data.fecha,
        horaInicio: data.horaInicio,
        horaFin: hFin,
        citaIdExcluir: Number(targetId),
      });

      if (availCheck && availCheck.disponible === false) {
        setFormError(availCheck.motivo || "El horario seleccionado no se encuentra disponible");
        setIsSubmitting(false);
        return;
      }

      const rawAdicionales = Array.isArray(data.adicionales) ? data.adicionales : [data.adicionales].filter(Boolean);
      const adicionalIds = rawAdicionales.map(Number).filter((n) => !isNaN(n));

      const payload = {
        clienteId: Number(data.clienteId),
        empleadoId: Number(data.empleadoId),
        servicioId: Number(data.servicioId),
        fecha: data.fecha,
        horaInicio: data.horaInicio,
        horaFin: hFin,
        duracionMinutos: durMin,
        precioServicio: Number(editServiceObj?.precioBase ?? editServiceObj?.precio ?? editServiceObj?.price ?? editingAppointment.precioServicio ?? 0),
        costoAdicionales: editCost - Number(editServiceObj?.precioBase ?? editServiceObj?.precio ?? editServiceObj?.price ?? 0),
        costoTotal: editCost || Number(editingAppointment.costoTotal ?? 0),
        observaciones: data.observaciones?.trim() || null,
        adicionalIds,
      };

      await updateAppointment(targetId, payload);
      setNotification("Cita actualizada correctamente.");
      setEditingAppointment(null);
      await fetchData();
    } catch (err) {
      setFormError(err.message || "Error al actualizar la cita");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenCancel = (apt) => {
    setCancelingAppointment(apt);
    setCancelReason("");
    setFormError(null);
  };

  const onSubmitCancel = async (e) => {
    e.preventDefault();
    if (!cancelingAppointment || cancelReason.trim().length < 5) {
      setFormError("El motivo de cancelación debe contener al menos 5 caracteres");
      return;
    }
    setIsSubmitting(true);
    setFormError(null);

    try {
      const targetId = cancelingAppointment.id || cancelingAppointment._id;
      await cancelAppointment(targetId, cancelReason.trim());
      setNotification("Cita cancelada correctamente.");
      setCancelingAppointment(null);
      await fetchData();
    } catch (err) {
      setFormError(err.message || "Error al cancelar la cita");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenStatus = (apt) => {
    setStatusAppointment(apt);
    const currStat = apt.estadoCitaId || apt.estadoCita?.id || (statuses[0]?.id ? String(statuses[0].id) : "");
    const currentAllowedStatus = changeableStatuses.find((status) => String(status.id) === String(currStat));
    setNewStatusId(String(currentAllowedStatus?.id || changeableStatuses[0]?.id || ""));
    setFormError(null);
  };

  const onSubmitStatus = async (e) => {
    e.preventDefault();
    if (!statusAppointment || !newStatusId) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const targetId = statusAppointment.id || statusAppointment._id;
      await changeAppointmentStatus(targetId, Number(newStatusId));
      setNotification("Estado de la cita actualizado correctamente.");
      setStatusAppointment(null);
      await fetchData();
    } catch (err) {
      setFormError(err.message || "Error al cambiar el estado");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredAppointments = useMemo(() => {
    if (!appointmentDateFilter) return appointments;
    return appointments.filter((appointment) => getAppointmentDate(appointment) === appointmentDateFilter);
  }, [appointments, appointmentDateFilter]);

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Citas</h1>
          <p className="text-gray-600 mt-1">
            Gestión y agendamiento de citas de entrenamiento personal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="appointments-date-filter" className="text-sm font-medium text-gray-600">Fecha:</label>
          <Input id="appointments-date-filter" type="date" value={appointmentDateFilter} onChange={(event) => setAppointmentDateFilter(event.target.value)} className="w-auto" />
          {appointmentDateFilter && <Button type="button" variant="outline" onClick={() => setAppointmentDateFilter("")}>Todas las fechas</Button>}
          {canManage && (
            <Button onClick={() => {
              setFormError(null);
              setIsCreateOpen(true);
            }} className="self-start sm:self-auto">
              <PlusCircle className="w-4 h-4 mr-1.5" />
              Nueva Cita
            </Button>
          )}
        </div>
      </div>

      {notification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{notification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Creación de Citas */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => {
        setIsCreateOpen(open);
        if (!open) {
          setFormError(null);
          resetCreate();
        }
      }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Agendar Nueva Cita</DialogTitle>
            <DialogDescription>
              Selecciona el cliente, servicio principal, adicionales, entrenador, fecha y hora. El costo y duración se calcularán automáticamente.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitCreate(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            {/* Selección de Cliente */}
            <div>
              <label htmlFor="create-cita-cliente" className="block text-sm font-medium text-gray-700 mb-1">
                Cliente: <RequiredMark value={createClienteId} />
              </label>
              <select
                id="create-cita-cliente"
                className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...registerCreate("clienteId", {
                  required: "Debes seleccionar un cliente",
                })}
              >
                <option value="">-- Seleccionar cliente --</option>
                {clients.map((c) => (
                  <option key={c.id || c._id} value={c.id || c._id}>
                    {[c.nombre || c.name, c.primerApellido || c.apellido || c.lastname].filter(Boolean).join(" ")} ({c.correo || c.email || "Cliente"})
                  </option>
                ))}
              </select>
              {errorsCreate.clienteId && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.clienteId.message}</p>
              )}
            </div>

            {/* Servicio Principal */}
            <div>
              <label htmlFor="create-cita-servicio" className="block text-sm font-medium text-gray-700 mb-1">
                Servicio Principal: <RequiredMark value={createServicioId} />
              </label>
              <select
                id="create-cita-servicio"
                className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...registerCreate("servicioId", {
                  required: "El servicio principal es obligatorio",
                })}
              >
                <option value="">-- Seleccionar servicio principal --</option>
                {services.map((s) => (
                  <option key={s.id || s._id} value={s.id || s._id}>
                    {s.nombre || s.name} — ${s.precioBase ?? s.precio ?? s.price ?? 0} ({s.duracionMinutos ?? s.duracion ?? s.duration ?? 0} min)
                  </option>
                ))}
              </select>
              {errorsCreate.servicioId && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.servicioId.message}</p>
              )}
            </div>

            {/* Servicios Adicionales */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Servicios Adicionales (Opcional):
              </label>
              {extras.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No hay servicios adicionales registrados.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 border border-gray-200 rounded-md bg-gray-50">
                  {extras.map((ex) => {
                    const exId = String(ex.id || ex._id);
                    const title = ex.nombre || ex.name;
                    const price = ex.precio ?? ex.price ?? 0;

                    return (
                      <label
                        key={exId}
                        className="flex items-center gap-2 p-1.5 rounded hover:bg-white text-xs font-medium text-gray-700 cursor-pointer border border-transparent hover:border-gray-200"
                      >
                        <input
                          type="checkbox"
                          value={exId}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          {...registerCreate("adicionales")}
                        />
                        <span className="truncate">
                          {title} (+${price})
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Empleado / Entrenador */}
            <div>
              <label htmlFor="create-cita-empleado" className="block text-sm font-medium text-gray-700 mb-1">
                Entrenador / Empleado: <RequiredMark value={createEmpleadoId} />
              </label>
              <select
                id="create-cita-empleado"
                className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...registerCreate("empleadoId", {
                  required: "Debes asignar un entrenador",
                })}
              >
                <option value="">-- Seleccionar entrenador --</option>
                {employees.map((emp) => (
                  <option key={emp.id || emp._id} value={emp.id || emp._id}>
                    {getEmployeeOptionLabel(emp)}
                  </option>
                ))}
              </select>
              {errorsCreate.empleadoId && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.empleadoId.message}</p>
              )}
            </div>

            {/* Fecha y Hora con selector de horarios disponibles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="create-cita-fecha" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha: <RequiredMark value={createFecha} />
                </label>
                <Input
                  id="create-cita-fecha"
                  type="date"
                  min={getTodayLocalDate()}
                  {...registerCreate("fecha", {
                    required: "La fecha es obligatoria",
                    validate: (value) => value >= getTodayLocalDate() || "No se pueden agendar citas en fechas pasadas",
                  })}
                />
                {errorsCreate.fecha && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.fecha.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="create-cita-hora" className="block text-sm font-medium text-gray-700 mb-1">
                  Hora de inicio (Disponible): <RequiredMark value={createHoraInicio} />
                </label>
                {createFecha && createEmpleadoId ? (
                  createAvailableSlots.length > 0 ? (
                    <select
                      id="create-cita-hora"
                      className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                      {...registerCreate("horaInicio", {
                        required: "Selecciona un horario disponible",
                      })}
                    >
                      <option value="">-- Seleccionar horario --</option>
                      {createAvailableSlots.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot} (hasta {calculateEndTime(slot, createDuration || 60)})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
                      {createAvailabilityMessage}
                    </div>
                  )
                ) : (
                  <Input
                    id="create-cita-hora"
                    type="time"
                    placeholder="Elige fecha y entrenador"
                    {...registerCreate("horaInicio", {
                      required: "La hora de inicio es obligatoria",
                    })}
                  />
                )}
                {errorsCreate.horaInicio && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.horaInicio.message}</p>
                )}
              </div>
            </div>

            {/* Observaciones */}
            <div>
              <label htmlFor="create-cita-obs" className="block text-sm font-medium text-gray-700 mb-1">
                Observaciones (opcional):
              </label>
              <textarea
                id="create-cita-obs"
                rows={2}
                placeholder="Indicaciones o requerimientos especiales del cliente..."
                className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...registerCreate("observaciones")}
              />
            </div>

            {/* Resumen con cálculo automático */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-lg space-y-2">
              <h4 className="text-xs font-semibold text-indigo-950 uppercase tracking-wider">
                Cálculo Automático
              </h4>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-indigo-600" />
                  Costo Total Estimado:
                </span>
                <span className="font-bold text-indigo-700 text-base">
                  ${createCost.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Duración Total Estimada:
                </span>
                <span className="font-bold text-gray-800">
                  {createDuration} minutos {createHoraInicio ? `(${createHoraInicio} - ${createHoraFin})` : ""}
                </span>
              </div>
            </div>

            {formError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter className="pt-4 border-t border-gray-100">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Agendando..." : "Guardar Cita"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Dialog para Editar Cita */}
      <Dialog open={Boolean(editingAppointment)} onOpenChange={(open) => {
        if (!open) {
          setEditingAppointment(null);
          setFormError(null);
        }
      }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Modificar Cita</DialogTitle>
            <DialogDescription>
              Actualiza cliente, servicio, adicionales, entrenador o franja horaria.
            </DialogDescription>
          </DialogHeader>

          {editingAppointment && (
            <form onSubmit={handleSubmitEdit(onSubmitEdit)} className="space-y-4 py-2" noValidate>
              <div>
                <label htmlFor="edit-cita-cliente" className="block text-sm font-medium text-gray-700 mb-1">
                  Cliente: <RequiredMark value={editClienteId} />
                </label>
                <select
                  id="edit-cita-cliente"
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("clienteId", {
                    required: "Debes seleccionar un cliente",
                  })}
                >
                  <option value="">-- Seleccionar cliente --</option>
                  {clients.map((c) => (
                    <option key={c.id || c._id} value={c.id || c._id}>
                      {[c.nombre || c.name, c.primerApellido || c.apellido || c.lastname].filter(Boolean).join(" ")} ({c.correo || c.email || "Cliente"})
                    </option>
                  ))}
                </select>
                {errorsEdit.clienteId && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.clienteId.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="edit-cita-servicio" className="block text-sm font-medium text-gray-700 mb-1">
                  Servicio Principal: <RequiredMark value={editServicioId} />
                </label>
                <select
                  id="edit-cita-servicio"
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("servicioId", {
                    required: "El servicio principal es obligatorio",
                  })}
                >
                  <option value="">-- Seleccionar servicio principal --</option>
                  {services.map((s) => (
                    <option key={s.id || s._id} value={s.id || s._id}>
                      {s.nombre || s.name} — ${s.precioBase ?? s.precio ?? s.price ?? 0} ({s.duracionMinutos ?? s.duracion ?? s.duration ?? 0} min)
                    </option>
                  ))}
                </select>
                {errorsEdit.servicioId && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.servicioId.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Servicios Adicionales (Opcional):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 border border-gray-200 rounded-md bg-gray-50">
                  {extras.map((ex) => {
                    const exId = String(ex.id || ex._id);
                    const title = ex.nombre || ex.name;
                    const price = ex.precio ?? ex.price ?? 0;

                    return (
                      <label
                        key={exId}
                        className="flex items-center gap-2 p-1.5 rounded hover:bg-white text-xs font-medium text-gray-700 cursor-pointer border border-transparent hover:border-gray-200"
                      >
                        <input
                          type="checkbox"
                          value={exId}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          {...registerEdit("adicionales")}
                        />
                        <span className="truncate">
                          {title} (+${price})
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="edit-cita-empleado" className="block text-sm font-medium text-gray-700 mb-1">
                  Entrenador / Empleado: <RequiredMark value={editEmpleadoId} />
                </label>
                <select
                  id="edit-cita-empleado"
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("empleadoId", {
                    required: "Debes asignar un entrenador",
                  })}
                >
                  <option value="">-- Seleccionar entrenador --</option>
                  {employees.map((emp) => (
                    <option key={emp.id || emp._id} value={emp.id || emp._id}>
                      {getEmployeeOptionLabel(emp)}
                    </option>
                  ))}
                </select>
                {errorsEdit.empleadoId && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.empleadoId.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-cita-fecha" className="block text-sm font-medium text-gray-700 mb-1">
                    Fecha: <RequiredMark value={editFecha} />
                  </label>
                  <Input
                    id="edit-cita-fecha"
                    type="date"
                    {...registerEdit("fecha", {
                      required: "La fecha es obligatoria",
                    })}
                  />
                  {errorsEdit.fecha && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.fecha.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-cita-hora" className="block text-sm font-medium text-gray-700 mb-1">
                    Hora de inicio (Disponible): <RequiredMark value={editHoraInicio} />
                  </label>
                  {editFecha && editEmpleadoId ? (
                    editAvailableSlots.length > 0 ? (
                      <select
                        id="edit-cita-hora"
                        className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                        {...registerEdit("horaInicio", {
                          required: "Selecciona un horario disponible",
                        })}
                      >
                        <option value="">-- Seleccionar horario --</option>
                        {editAvailableSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot} (hasta {calculateEndTime(slot, editDuration || 60)})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
                        No hay horarios disponibles para esta fecha/entrenador (fuera de horario o restricción activa).
                      </div>
                    )
                  ) : (
                    <Input
                      id="edit-cita-hora"
                      type="time"
                      {...registerEdit("horaInicio", {
                        required: "La hora de inicio es obligatoria",
                      })}
                    />
                  )}
                  {errorsEdit.horaInicio && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.horaInicio.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="edit-cita-obs" className="block text-sm font-medium text-gray-700 mb-1">
                  Observaciones:
                </label>
                <textarea
                  id="edit-cita-obs"
                  rows={2}
                  placeholder="Indicaciones o requerimientos..."
                  className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("observaciones")}
                />
              </div>

              {/* Resumen */}
              <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-lg space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Costo Total:</span>
                  <span className="font-bold text-indigo-700">${editCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duración:</span>
                  <span className="font-bold text-gray-800">
                    {editDuration} min {editHoraInicio ? `(${editHoraInicio} - ${editHoraFin})` : ""}
                  </span>
                </div>
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <DialogFooter className="pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setEditingAppointment(null)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Actualizando..." : "Actualizar Cita"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Dialog para Cancelar Cita */}
      <Dialog open={Boolean(cancelingAppointment)} onOpenChange={(open) => {
        if (!open) {
          setCancelingAppointment(null);
          setFormError(null);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl text-red-600 flex items-center gap-2">
              <XCircle className="w-5 h-5" />
              Cancelar Cita
            </DialogTitle>
            <DialogDescription>
              Indica el motivo por el cual se cancela la cita. Esta acción no se puede revertir.
            </DialogDescription>
          </DialogHeader>

          {cancelingAppointment && (
            <form onSubmit={onSubmitCancel} className="space-y-4 py-2">
              <div>
                <label htmlFor="cancel-reason" className="block text-sm font-medium text-gray-700 mb-1">
                  Motivo de cancelación: <RequiredMark value={cancelReason} />
                </label>
                <textarea
                  id="cancel-reason"
                  rows={3}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Explica la razón de la cancelación (mínimo 5 caracteres)..."
                  required
                  className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                />
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <DialogFooter className="pt-2 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setCancelingAppointment(null)} disabled={isSubmitting}>
                  Volver
                </Button>
                <Button type="submit" variant="destructive" disabled={isSubmitting}>
                  {isSubmitting ? "Cancelando..." : "Confirmar Cancelación"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Dialog para Cambiar Estado */}
      <Dialog open={Boolean(statusAppointment)} onOpenChange={(open) => {
        if (!open) {
          setStatusAppointment(null);
          setFormError(null);
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-indigo-600" />
              Cambiar Estado de la Cita
            </DialogTitle>
            <DialogDescription>
              Selecciona el estado de la cita.
            </DialogDescription>
          </DialogHeader>

          {statusAppointment && (
            <form onSubmit={onSubmitStatus} className="space-y-4 py-2">
              <div>
                <label htmlFor="select-status" className="block text-sm font-medium text-gray-700 mb-1">
                  Nuevo Estado: <RequiredMark value={newStatusId} />
                </label>
                <select
                  id="select-status"
                  value={newStatusId}
                  onChange={(e) => setNewStatusId(e.target.value)}
                  required
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                >
                  <option value="">-- Seleccionar estado --</option>
                  {changeableStatuses.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.nombre?.toLowerCase() === "finalizada" ? "Completada" : st.nombre}
                    </option>
                  ))}
                </select>
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <DialogFooter className="pt-2 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setStatusAppointment(null)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Guardando..." : "Actualizar Estado"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal Dialog para Ver Detalle Completo de la Cita */}
      <Dialog open={Boolean(selectedAppointment)} onOpenChange={(open) => !open && setSelectedAppointment(null)}>
        {selectedAppointment && (
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {selectedAppointment.servicio?.nombre || selectedAppointment.servicioNombre || "Detalle de Cita"}
                </DialogTitle>
                {(() => {
                  const status = selectedAppointment.estadoCita?.nombre || selectedAppointment.estado || selectedAppointment.status || "Programada";
                  const normalizedStatus = status.toLowerCase();
                  const statusStyle = normalizedStatus === "cancelada"
                    ? "border-red-300 bg-red-100 text-red-900"
                    : normalizedStatus === "pendiente"
                    ? "border-amber-300 bg-amber-100 text-amber-950"
                    : normalizedStatus === "confirmada"
                    ? "border-blue-300 bg-blue-100 text-blue-950"
                    : normalizedStatus === "en proceso"
                    ? "border-purple-300 bg-purple-100 text-purple-950"
                    : normalizedStatus === "finalizada"
                    ? "border-green-300 bg-green-100 text-green-900"
                    : "border-slate-300 bg-slate-100 text-slate-900";
                  return <Badge variant="outline" className={statusStyle}>{status}</Badge>;
                })()}
              </div>
              <DialogDescription>
                Información detallada, servicios adicionales y desglose de horario.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-sm text-gray-700">
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100 space-y-2">
                <p>
                  <strong className="text-gray-900">Cliente: </strong>
                  {[
                    selectedAppointment.cliente?.nombre,
                    selectedAppointment.cliente?.primerApellido,
                    selectedAppointment.cliente?.segundoApellido,
                  ].filter(Boolean).join(" ") || selectedAppointment.clienteNombre || "Cliente"}
                </p>
                <p>
                  <strong className="text-gray-900">Entrenador: </strong>
                  {[
                    selectedAppointment.empleado?.usuario?.nombre,
                    selectedAppointment.empleado?.usuario?.primerApellido,
                  ].filter(Boolean).join(" ") || selectedAppointment.empleadoNombre || "Sin asignar"}
                </p>
                <p>
                  <strong className="text-gray-900">Fecha y Horario: </strong>
                  {selectedAppointment.fecha ? String(selectedAppointment.fecha).split("T")[0] : ""} (
                  {selectedAppointment.horaInicio || "--:--"} - {selectedAppointment.horaFin || "--:--"})
                </p>
                <p>
                  <strong className="text-gray-900">Duración: </strong>
                  {selectedAppointment.duracionMinutos ?? selectedAppointment.duracionTotal ?? 0} minutos
                </p>
              </div>

              {/* Adicionales */}
              {Array.isArray(selectedAppointment.adicionales) && selectedAppointment.adicionales.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                    Servicios Adicionales
                  </h4>
                  <ul className="space-y-1">
                    {selectedAppointment.adicionales.map((ad, idx) => (
                      <li key={ad.id || idx} className="flex justify-between p-2 bg-gray-50 rounded border border-gray-100 text-xs">
                        <span>{ad.nombre}</span>
                        <span className="font-semibold text-indigo-600">${Number(ad.precio ?? 0).toLocaleString()}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Costos */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Servicio Base</span>
                  <span className="text-base font-bold text-gray-800">
                    ${Number(selectedAppointment.precioServicio ?? 0).toLocaleString()}
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Costo Total</span>
                  <span className="text-base font-bold text-indigo-600">
                    ${Number(selectedAppointment.costoTotal ?? selectedAppointment.precio ?? 0).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Observaciones o Cancelación */}
              {selectedAppointment.observaciones && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Observaciones
                  </h4>
                  <p className="p-2.5 bg-gray-50 rounded border border-gray-100 text-xs text-gray-600">
                    {selectedAppointment.observaciones}
                  </p>
                </div>
              )}

              {selectedAppointment.motivoCancelacion && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="text-xs font-semibold text-red-800 uppercase tracking-wider mb-1">
                    Motivo de Cancelación
                  </h4>
                  <p className="text-xs text-red-700">
                    {selectedAppointment.motivoCancelacion}
                  </p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedAppointment(null)}>
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* Listado de Citas */}
      <DataStatus
        loading={loading}
        error={error}
        empty={filteredAppointments.length === 0}
        loadingMessage="Cargando citas..."
        emptyMessage={appointmentDateFilter ? "No hay citas para la fecha seleccionada." : "No hay citas agendadas en este momento."}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAppointments.map((item, index) => {
            const clientName =
              [
                item.cliente?.nombre,
                item.cliente?.primerApellido,
              ].filter(Boolean).join(" ") ||
              item.clienteNombre ||
              item.clientName ||
              "Cliente";

            const serviceName =
              item.servicio?.nombre ||
              item.servicioNombre ||
              item.serviceName ||
              "Entrenamiento Personal";

            const employeeName =
              [
                item.empleado?.usuario?.nombre,
                item.empleado?.usuario?.primerApellido,
              ].filter(Boolean).join(" ") ||
              item.empleado?.nombre ||
              item.empleadoNombre ||
              item.employeeName ||
              (item.empleadoId ? `Entrenador #${item.empleadoId}` : "Por asignar");

            const cost = item.costoTotal ?? item.totalCost ?? item.precio ?? 0;
            const duration = item.duracionMinutos ?? item.duracionTotal ?? item.duracion ?? 0;
            const status = item.estadoCita?.nombre || item.estado || item.status || "Programada";
            const normalizedStatus = status.toLowerCase();
            const isCancelled = normalizedStatus === "cancelada" || Boolean(item.motivoCancelacion);
            const statusStyle = isCancelled
              ? "border-red-300 bg-red-100 text-red-900"
              : normalizedStatus === "pendiente"
              ? "border-amber-300 bg-amber-100 text-amber-950"
              : normalizedStatus === "confirmada"
              ? "border-blue-300 bg-blue-100 text-blue-950"
              : normalizedStatus === "en proceso"
              ? "border-purple-300 bg-purple-100 text-purple-950"
              : normalizedStatus === "finalizada"
              ? "border-green-300 bg-green-100 text-green-900"
              : "border-slate-300 bg-slate-100 text-slate-900";

            return (
              <Card
                key={item.id || item._id || index}
                className={`flex flex-col justify-between hover:shadow-md transition-shadow ${
                  isCancelled ? "opacity-75 bg-gray-50 border-dashed" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base font-semibold flex items-center gap-2 text-gray-900">
                      <CalendarDays className="w-4 h-4 text-indigo-600" />
                      {serviceName}
                    </CardTitle>
                    <Badge variant="outline" className={`text-xs ${statusStyle}`}>
                      {status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 flex-1 text-sm text-gray-600">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>Cliente:</span>
                      <strong className="text-gray-800">{clientName}</strong>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 text-gray-400" />
                      <span>Entrenador:</span>
                      <span className="text-gray-800">{employeeName}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-100 space-y-1 text-xs">
                    {(item.fecha || item.date) && (
                      <p className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          Fecha: {String(item.fecha || item.date).split("T")[0]}{" "}
                          {item.horaInicio ? `(${item.horaInicio}${item.horaFin ? ` - ${item.horaFin}` : ""})` : item.hora ? `a las ${item.hora}` : ""}
                        </span>
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-medium text-gray-700">Duración: {duration} min</span>
                      <span className="font-bold text-indigo-600 text-sm">
                        ${Number(cost).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                  <div className="flex w-full gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs"
                      onClick={() => setSelectedAppointment(item)}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      Detalle
                    </Button>
                    {isAdmin && !isCancelled && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => handleOpenEdit(item)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        Editar
                      </Button>
                    )}
                  </div>

                  {(isAdmin || isTrainer) && (
                    <div className="flex w-full gap-2 pt-1 border-t border-gray-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="flex-1 text-xs text-gray-700 hover:bg-gray-100"
                        onClick={() => handleOpenStatus(item)}
                      >
                        <RefreshCw className="w-3.5 h-3.5 mr-1 text-indigo-600" />
                        Cambiar estado
                      </Button>
                      {isAdmin && !isCancelled && (
                        <Button
                          variant="destructive"
                          size="sm"
                          className="flex-1 text-xs"
                          onClick={() => handleOpenCancel(item)}
                        >
                          <XCircle className="w-3.5 h-3.5 mr-1" />
                          Cancelar
                        </Button>
                      )}
                    </div>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DataStatus>
    </section>
  );
}

export default Appointments;
