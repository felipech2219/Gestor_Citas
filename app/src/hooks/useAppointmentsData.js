import { useCallback, useEffect, useState } from "react";
import { getAppointments } from "../services/appointmentsService";
import { getServices } from "../services/servicesService";
import { getExtras } from "../services/extrasService";
import { getEmployees } from "../services/employeesService";
import { getClients } from "../services/clientsService";
import { getAppointmentStatuses } from "../services/appointmentStatusesService";
import { getSchedules } from "../services/schedulesService";
import { getRestrictions } from "../services/restrictionsService";

function asList(result) {
  return Array.isArray(result) ? result : result?.data || [];
}

export function useAppointmentsData({ user, isAdmin, isClient, isTrainer }) {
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

  const refreshAppointmentsData = useCallback(async () => {
    try {
      setLoading(true);
      const [appointmentsResult, servicesResult, extrasResult, employeesResult, clientsResult, statusesResult, schedulesResult, restrictionsResult] = await Promise.all([
        getAppointments().catch(() => []),
        getServices().catch(() => []),
        getExtras().catch(() => []),
        getEmployees().catch(() => []),
        getClients().catch(() => []),
        getAppointmentStatuses().catch(() => []),
        getSchedules().catch(() => []),
        getRestrictions().catch(() => []),
      ]);

      const appointmentItems = asList(appointmentsResult);
      const employeeItems = asList(employeesResult);
      const ownEmployee = employeeItems.find((employee) =>
        String(employee.usuarioId || employee.usuario?.id || "") === String(user?.id || "")
      );
      const ownEmployeeId = user?.empleadoId || user?.empleado?.id || ownEmployee?.id;
      const visibleAppointments = isAdmin
        ? appointmentItems
        : isClient
          ? appointmentItems.filter((appointment) => String(appointment.clienteId || appointment.cliente?.id || "") === String(user?.id || ""))
          : isTrainer && ownEmployeeId
            ? appointmentItems.filter((appointment) => String(appointment.empleadoId || appointment.empleado?.id || "") === String(ownEmployeeId))
            : [];

      setAvailabilityAppointments(appointmentItems);
      setAppointments(visibleAppointments);
      setServices(asList(servicesResult));
      setExtras(asList(extrasResult));
      setEmployees(employeeItems);
      const clientItems = asList(clientsResult);
      setClients(isAdmin || isTrainer ? clientItems : isClient && user?.id ? [user] : []);
      setStatuses(asList(statusesResult));
      setSchedules(asList(schedulesResult));
      setRestrictions(asList(restrictionsResult));
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar las citas");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, isClient, isTrainer, user]);

  useEffect(() => {
    refreshAppointmentsData();
  }, [refreshAppointmentsData]);

  return {
    appointments,
    availabilityAppointments,
    services,
    extras,
    employees,
    clients,
    statuses,
    schedules,
    restrictions,
    loading,
    error,
    refreshAppointmentsData,
  };
}

export default useAppointmentsData;
