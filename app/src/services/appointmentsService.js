import { getResource, postResource, putResource, patchResource } from "./apiConfig";

export async function getAppointments() {
  return await getResource(
    "/citas",
    "/appointments",
    "Error al obtener las citas"
  );
}

export async function getAppointmentById(id) {
  return await getResource(
    `/citas/${id}`,
    `/appointments/${id}`,
    "Error al obtener la cita"
  );
}

export async function createAppointment(appointmentData) {
  return await postResource(
    "/citas",
    appointmentData,
    "/appointments",
    "Error al agendar la cita"
  );
}

export async function updateAppointment(id, appointmentData) {
  return await putResource(
    `/citas/${id}`,
    appointmentData,
    `/appointments/${id}`,
    "Error al actualizar la cita"
  );
}

export async function cancelAppointment(id, motivoCancelacion) {
  return await patchResource(
    `/citas/${id}/cancelar`,
    { motivoCancelacion },
    `/appointments/${id}/cancel`,
    "Error al cancelar la cita"
  );
}

export async function changeAppointmentStatus(id, estadoCitaId) {
  return await patchResource(
    `/citas/${id}/estado`,
    { estadoCitaId },
    `/appointments/${id}/status`,
    "Error al cambiar el estado de la cita"
  );
}

export async function checkAppointmentAvailability(availabilityData) {
  return await postResource(
    "/citas/disponibilidad",
    availabilityData,
    "/appointments/availability",
    "Error al verificar disponibilidad"
  );
}

export async function getEmployeeSchedule(empleadoId, fecha) {
  return await getResource(
    `/citas/agenda-empleado/${empleadoId}?fecha=${fecha}`,
    `/appointments/employee-schedule/${empleadoId}?date=${fecha}`,
    "Error al obtener la agenda del empleado"
  );
}



