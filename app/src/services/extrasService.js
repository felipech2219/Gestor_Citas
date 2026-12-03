import { getResource, postResource } from "./apiConfig";

export async function getExtras() {
  return await getResource(
    "/servicios-adicionales",
    "/extras",
    "Error al obtener los servicios adicionales"
  );
}

export async function getExtraById(id) {
  return await getResource(
    `/servicios-adicionales/${id}`,
    `/extras/${id}`,
    "Error al obtener el servicio adicional"
  );
}

export async function createExtra(extraData) {
  return await postResource(
    "/servicios-adicionales",
    extraData,
    "/extras",
    "Error al crear el servicio adicional"
  );
}

