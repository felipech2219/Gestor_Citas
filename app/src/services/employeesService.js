import { getResource, postResource } from "./apiConfig";

export async function getEmployees() {
  return await getResource("/employees", "/empleados", "Error al obtener los empleados");
}

export async function getEmployeeById(id) {
  return await getResource(
    `/employees/${id}`,
    `/empleados/${id}`,
    "Error al obtener el empleado"
  );
}

export async function createEmployee(employeeData) {
  return await postResource(
    "/employees",
    employeeData,
    "/empleados",
    "Error al registrar el empleado"
  );
}
