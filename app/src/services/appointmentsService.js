import { getResource, postResource } from "./apiConfig";

export async function getAppointments() {
  return await getResource(
    "/appointments",
    "/citas",
    "Error al obtener las citas"
  );
}

export async function getAppointmentById(id) {
  return await getResource(
    `/appointments/${id}`,
    `/citas/${id}`,
    "Error al obtener la cita"
  );
}

export async function createAppointment(appointmentData) {
  return await postResource(
    "/appointments",
    appointmentData,
    "/citas",
    "Error al agendar la cita"
  );
}
