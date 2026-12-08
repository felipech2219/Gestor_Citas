import { getResource } from "./apiConfig";

export async function getAppointmentStatuses() {
  return await getResource(
    "/estados-cita",
    "/appointment-statuses",
    "Error al obtener los estados de cita"
  );
}
