import { getResource } from "./apiConfig";

export async function getSpecialties() {
  return await getResource("/especialidades", "/specialties", "Error al obtener las especialidades");
}
