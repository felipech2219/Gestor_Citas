import { getResource } from "./apiConfig";

export async function getRestrictions() {
  return await getResource(
    "/restricciones-horario",
    "/restrictions",
    "Error al obtener las restricciones"
  );
}
