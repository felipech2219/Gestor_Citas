import { getResource, postResource, putResource, patchResource } from "./apiConfig";

export async function getServices() {
  return await getResource("/servicios", "/services", "Error al obtener los servicios");
}

export async function getServiceById(id) {
  return await getResource(
    `/servicios/${id}`,
    `/services/${id}`,
    "Error al obtener el servicio"
  );
}

export async function createService(serviceData) {
  return await postResource(
    "/servicios",
    serviceData,
    "/services",
    "Error al crear el servicio"
  );
}

export async function updateService(id, serviceData) {
  return await putResource(
    `/servicios/${id}`,
    serviceData,
    `/services/${id}`,
    "Error al actualizar el servicio"
  );
}

export async function toggleServiceStatus(id, activo) {
  return await patchResource(
    `/servicios/${id}/estado`,
    { activo },
    `/services/${id}/status`,
    "Error al cambiar el estado del servicio"
  );
}

export async function uploadImage(file, previousFileName = null) {
  const formData = new FormData();
  formData.append("image", file);
  if (previousFileName) {
    formData.append("previousFileName", previousFileName);
  }
  return await postResource(
    "/images",
    formData,
    "/images/upload",
    "Error al subir la imagen"
  );
}
