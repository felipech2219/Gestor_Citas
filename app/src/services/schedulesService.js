import { getResource, postResource, putResource, patchResource } from "./apiConfig";

export async function getSchedules() {
  return await getResource(
    "/horarios-atencion",
    "/schedules",
    "Error al obtener los horarios"
  );
}

export async function getWeekdays() {
  return await getResource("/dias-semana", "/weekdays", "Error al obtener los días de la semana");
}

export async function createSchedule(scheduleData) {
  return await postResource(
    "/horarios-atencion",
    scheduleData,
    "/schedules",
    "Error al crear el horario"
  );
}

export async function updateSchedule(id, scheduleData) {
  return await putResource(
    `/horarios-atencion/${id}`,
    scheduleData,
    `/schedules/${id}`,
    "Error al actualizar el horario"
  );
}

export async function updateScheduleStatus(id, activo) {
  return await patchResource(
    `/horarios-atencion/${id}/estado`,
    { activo },
    `/schedules/${id}/status`,
    "Error al cambiar el estado del horario"
  );
}
