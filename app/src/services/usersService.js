import { putResource } from "./apiConfig";

export async function updateUser(id, userData) {
  return await putResource(
    `/usuarios/${id}`,
    userData,
    `/users/${id}`,
    "Error al actualizar los datos del usuario"
  );
}
