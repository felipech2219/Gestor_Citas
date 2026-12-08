import { getResource } from "./apiConfig";

export async function getClients() {
  return await getResource(
    "/usuarios?rol=Cliente",
    "/clientes",
    "Error al obtener los clientes"
  );
}
