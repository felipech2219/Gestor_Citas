import { getResource, postResource } from "./apiConfig";

export async function getExtras() {
  return await getResource("/extras", "/adicionales", "Error al obtener los servicios adicionales");
}

export async function getExtraById(id) {
  return await getResource(
    `/extras/${id}`,
    `/adicionales/${id}`,
    "Error al obtener el servicio adicional"
  );
}

export async function createExtra(extraData) {
  return await postResource(
    "/extras",
    extraData,
    "/adicionales",
    "Error al crear el servicio adicional"
  );
}
