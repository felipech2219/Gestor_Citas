import { getResource } from "./apiConfig";

export async function getClients() {
  return await getResource(
    "/clients",
    "/clientes",
    "Error al obtener los clientes"
  );
}
