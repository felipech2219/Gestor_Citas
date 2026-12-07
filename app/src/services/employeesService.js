import { getResource, postResource, putResource, patchResource } from "./apiConfig";

export async function getEmployees() {
  return await getResource("/empleados", "/employees", "Error al obtener los empleados");
}

export async function getEmployeeById(id) {
  return await getResource(
    `/empleados/${id}`,
    `/employees/${id}`,
    "Error al obtener el empleado"
  );
}

export async function createEmployee(employeeData) {
  return await postResource(
    "/empleados",
    employeeData,
    "/employees",
    "Error al registrar el empleado"
  );
}

export async function updateEmployee(id, employeeData) {
  return await putResource(
    `/empleados/${id}`,
    employeeData,
    `/employees/${id}`,
    "Error al actualizar el empleado"
  );
}

export async function toggleEmployeeStatus(id, activo) {
  return await patchResource(
    `/empleados/${id}/estado`,
    { activo },
    `/employees/${id}/status`,
    "Error al cambiar el estado del empleado"
  );
}

