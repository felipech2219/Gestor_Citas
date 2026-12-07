import { getResource, postResource, putResource, patchResource } from "./apiConfig";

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

export async function updateExtra(id, extraData) {
  return await putResource(
    `/servicios-adicionales/${id}`,
    extraData,
    `/extras/${id}`,
    "Error al actualizar el servicio adicional"
  );
}

export async function toggleExtraStatus(id, activo) {
  return await patchResource(
    `/servicios-adicionales/${id}/estado`,
    { activo },
    `/extras/${id}/status`,
    "Error al cambiar el estado del servicio adicional"
  );
}

