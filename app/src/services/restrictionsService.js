import { getResource, postResource } from "./apiConfig";

export async function getRestrictions() {
  return await getResource(
    "/restricciones-horario",
    "/restrictions",
    "Error al obtener las restricciones"
  );
}

export async function getRestrictionTypes() {
  return await getResource("/tipos-restriccion-horario", "/restriction-types", "Error al obtener los tipos de restricción");
}

export async function createRestriction(restrictionData) {
  return await postResource("/restricciones-horario", restrictionData, "/restrictions", "Error al crear la restricción");
}
