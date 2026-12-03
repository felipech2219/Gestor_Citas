import { getResource } from "./apiConfig";

export async function getSchedules() {
  return await getResource(
    "/horarios-atencion",
    "/schedules",
    "Error al obtener los horarios"
  );
}
