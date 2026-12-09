import { useState, useEffect } from "react";
import { getSchedules, getWeekdays, createSchedule, updateSchedule, updateScheduleStatus } from "../services/schedulesService";
import DataStatus from "../components/common/DataStatus";
import RequiredMark from "../components/common/RequiredMark";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Eye, Calendar, Clock, UserCheck, PlusCircle, AlertCircle, Pencil } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

function Schedules() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [editingSchedule, setEditingSchedule] = useState(null);
  const [scheduleStatusConfirmation, setScheduleStatusConfirmation] = useState(null);
  const [weekdays, setWeekdays] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [form, setForm] = useState({ diaSemanaId: "", horaInicio: "08:00", horaFin: "17:00" });

  useEffect(() => {
    let isMounted = true;

    Promise.all([getSchedules(), getWeekdays()])
      .then(([data, weekdayData]) => {
        if (isMounted) {
          const items = Array.isArray(data) ? data : data?.data || [];
          const days = Array.isArray(weekdayData) ? weekdayData : weekdayData?.data || [];
          setSchedules(items);
          setWeekdays(days);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Error al cargar los horarios");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreateSchedule = async (event) => {
    event.preventDefault();
    setFormError(null);
    setNotification(null);
    if (!form.diaSemanaId) {
      setFormError("Selecciona un día de la semana.");
      return;
    }
    if (form.horaInicio >= form.horaFin) {
      setFormError("La hora de fin debe ser posterior a la hora de inicio.");
      return;
    }

    setIsSubmitting(true);
    try {
      const scheduleData = {
        diaSemanaId: Number(form.diaSemanaId),
        horaInicio: form.horaInicio,
        horaFin: form.horaFin,
      };
      if (editingSchedule) await updateSchedule(editingSchedule.id || editingSchedule._id, scheduleData);
      else await createSchedule(scheduleData);
      const refreshed = await getSchedules();
      setSchedules(Array.isArray(refreshed) ? refreshed : refreshed?.data || []);
      setNotification(editingSchedule ? "Horario actualizado correctamente." : "Horario de disponibilidad creado correctamente.");
      setIsCreateOpen(false);
      setEditingSchedule(null);
      setForm({ diaSemanaId: "", horaInicio: "08:00", horaFin: "17:00" });
    } catch (err) {
      setFormError(err.message || "No se pudo crear el horario.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditSchedule = (schedule) => {
    const dayName = schedule.dia || schedule.day || schedule.diaSemana?.nombre;
    const matchedDay = weekdays.find((day) => day.nombre === dayName);
    setEditingSchedule(schedule);
    setForm({
      diaSemanaId: String(schedule.diaSemanaId || schedule.diaSemana?.id || matchedDay?.id || ""),
      horaInicio: (schedule.horaInicio || schedule.hora_inicio || schedule.startTime || "08:00").substring(0, 5),
      horaFin: (schedule.horaFin || schedule.hora_fin || schedule.endTime || "17:00").substring(0, 5),
    });
    setSelectedSchedule(null);
    setFormError(null);
    setIsCreateOpen(true);
  };

  const handleToggleSchedule = (schedule) => {
    const id = schedule.id || schedule._id;
    if (!id) return setFormError("No se puede identificar este horario.");
    const nextActive = schedule.activo === false;
    setScheduleStatusConfirmation({ schedule, nextActive });
  };

  const confirmToggleSchedule = async () => {
    if (!scheduleStatusConfirmation) return;
    const { schedule, nextActive } = scheduleStatusConfirmation;
    const id = schedule.id || schedule._id;
    setIsSubmitting(true);
    setFormError(null);
    try {
      await updateScheduleStatus(id, nextActive);
      const refreshed = await getSchedules();
      setSchedules(Array.isArray(refreshed) ? refreshed : refreshed?.data || []);
      setSelectedSchedule(null);
      setScheduleStatusConfirmation(null);
      setNotification(nextActive ? "Horario activado correctamente." : "Horario desactivado correctamente.");
    } catch (err) {
      setFormError(err.message || "No se pudo cambiar el estado del horario.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Horarios</h1>
            <p className="text-gray-600 mt-1">Configura los días y turnos generales de atención para las citas de todos los entrenadores.</p>
          </div>
          <Button onClick={() => { setEditingSchedule(null); setForm({ diaSemanaId: "", horaInicio: "08:00", horaFin: "17:00" }); setFormError(null); setIsCreateOpen(true); }}>
            <PlusCircle className="w-4 h-4 mr-1.5" />Agregar horario
          </Button>
        </div>
      </div>

      {notification && <Alert variant="success" className="mb-5"><AlertDescription>{notification}</AlertDescription></Alert>}

      <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) { setFormError(null); setEditingSchedule(null); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingSchedule ? "Editar horario de atención" : "Agregar horario de atención"}</DialogTitle>
            <DialogDescription>Este horario general aplica a las citas de todos los entrenadores.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSchedule} className="space-y-4 py-2">
            <div>
              <label htmlFor="schedule-weekday" className="block text-sm font-medium text-gray-700 mb-1">Día de la semana <RequiredMark value={form.diaSemanaId} /></label>
              <select id="schedule-weekday" value={form.diaSemanaId} onChange={(event) => setForm((current) => ({ ...current, diaSemanaId: event.target.value }))} required className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm">
                <option value="">Selecciona un día</option>
                {weekdays.map((day) => <option key={day.id} value={day.id}>{day.nombre}</option>)}
              </select>
              {weekdays.length === 0 && <p className="mt-1 text-xs text-amber-700">No se cargaron los días. Verifica que la API tenga ejecutado el seed inicial.</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="schedule-start" className="block text-sm font-medium text-gray-700 mb-1">Hora de inicio <RequiredMark value={form.horaInicio} /></label>
                <Input id="schedule-start" type="time" value={form.horaInicio} onChange={(event) => setForm((current) => ({ ...current, horaInicio: event.target.value }))} required />
              </div>
              <div>
                <label htmlFor="schedule-end" className="block text-sm font-medium text-gray-700 mb-1">Hora de fin <RequiredMark value={form.horaFin} /></label>
                <Input id="schedule-end" type="time" value={form.horaFin} onChange={(event) => setForm((current) => ({ ...current, horaFin: event.target.value }))} required />
              </div>
            </div>
            {formError && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{formError}</AlertDescription></Alert>}
            <DialogFooter className="pt-3 border-t">
              <Button type="button" variant="outline" onClick={() => { setIsCreateOpen(false); setEditingSchedule(null); }} disabled={isSubmitting}>Cancelar</Button>
              <Button type="submit" disabled={isSubmitting || weekdays.length === 0}>{isSubmitting ? "Guardando..." : editingSchedule ? "Guardar cambios" : "Guardar horario"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DataStatus
        loading={loading}
        error={error}
        empty={schedules.length === 0}
        loadingMessage="Cargando horarios..."
        emptyMessage="No hay horarios registrados en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {schedules.map((schedule, index) => {
            const day =
              schedule.dia ||
              schedule.day ||
              schedule.diaSemana?.nombre ||
              (typeof schedule.diaSemana === "string" ? schedule.diaSemana : "") ||
              schedule.nombreDia ||
              "Día no especificado";
            const startTime =
              schedule.horaInicio || schedule.hora_inicio || schedule.startTime;
            const endTime =
              schedule.horaFin || schedule.hora_fin || schedule.endTime;
            const employeeName =
              schedule.empleado?.nombre ||
              schedule.empleado?.name ||
              schedule.empleadoNombre ||
              schedule.entrenador ||
              schedule.employee?.name ||
              (schedule.empleadoId ? `Empleado #${schedule.empleadoId}` : null);

            return (
              <Card
                key={schedule.id || schedule._id || index}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-indigo-600" />
                      {day}
                    </CardTitle>
                <Badge variant={schedule.activo === false ? "secondary" : "success"} className="shrink-0">
                      {schedule.activo === false ? "Inactivo" : "Disponible"}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <div className="space-y-2 text-sm text-gray-600">
                    {(startTime || endTime) && (
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                        <span>{startTime || "--:--"} - {endTime || "--:--"}</span>
                      </p>
                    )}

                    {employeeName && (
                      <p className="flex items-center gap-2">
                        <UserCheck className="w-4 h-4 text-gray-400 shrink-0" />
                        <span>{employeeName}</span>
                      </p>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t border-gray-100 flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setSelectedSchedule(schedule)}
                  >
                    <Eye className="w-4 h-4 mr-1.5" />
                    Ver Detalle
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DataStatus>

      {/* Modal Dialog para detalle de horario */}
      <Dialog
        open={Boolean(selectedSchedule)}
        onOpenChange={(open) => !open && setSelectedSchedule(null)}
      >
        {selectedSchedule && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {selectedSchedule.dia ||
                    selectedSchedule.day ||
                    selectedSchedule.diaSemana?.nombre ||
                    (typeof selectedSchedule.diaSemana === "string" ? selectedSchedule.diaSemana : "") ||
                    "Detalle de Horario"}
                </DialogTitle>
                <Badge variant={selectedSchedule.activo === false ? "secondary" : "success"}>
                  {selectedSchedule.activo === false ? "Turno Inactivo" : "Turno Activo"}
                </Badge>
              </div>
              <DialogDescription>
                Horario general de atención para las citas de todos los entrenadores.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-medium">Día programado:</span>
                  <span className="font-semibold text-gray-800">
                    {selectedSchedule.dia || selectedSchedule.day || selectedSchedule.diaSemana?.nombre || (typeof selectedSchedule.diaSemana === "string" ? selectedSchedule.diaSemana : "No indicado")}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-medium">Hora de inicio:</span>
                  <span className="font-semibold text-indigo-600">
                    {selectedSchedule.horaInicio || selectedSchedule.hora_inicio || selectedSchedule.startTime || "--:--"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-medium">Hora de finalización:</span>
                  <span className="font-semibold text-indigo-600">
                    {selectedSchedule.horaFin || selectedSchedule.hora_fin || selectedSchedule.endTime || "--:--"}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-500 font-medium">Aplica a:</span>
                  <span className="font-semibold text-gray-900">Todos los entrenadores</span>
                </div>
              </div>
            </div>

            <DialogFooter>
              {formError && <Alert variant="destructive" className="w-full"><AlertCircle className="h-4 w-4" /><AlertDescription>{formError}</AlertDescription></Alert>}
              <Button variant="outline" onClick={() => openEditSchedule(selectedSchedule)}>
                <Pencil className="w-4 h-4 mr-1.5" />Editar
              </Button>
              <Button variant={selectedSchedule.activo === false ? "default" : "destructive"} disabled={isSubmitting} onClick={() => handleToggleSchedule(selectedSchedule)}>
                {selectedSchedule.activo === false ? "Activar" : "Desactivar"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setSelectedSchedule(null)}
              >
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      <Dialog open={Boolean(scheduleStatusConfirmation)} onOpenChange={(open) => !open && !isSubmitting && setScheduleStatusConfirmation(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{scheduleStatusConfirmation?.nextActive ? "Activar horario" : "Desactivar horario"}</DialogTitle>
            <DialogDescription>
              {scheduleStatusConfirmation?.nextActive
                ? "Este horario volverá a ofrecer disponibilidad para todos los entrenadores."
                : "Este horario dejará de ofrecer disponibilidad para todos los entrenadores. Las citas existentes se conservarán."}
            </DialogDescription>
          </DialogHeader>
          {formError && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{formError}</AlertDescription></Alert>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => { setScheduleStatusConfirmation(null); setFormError(null); }}>Cancelar</Button>
            <Button type="button" variant={scheduleStatusConfirmation?.nextActive ? "default" : "destructive"} disabled={isSubmitting} onClick={confirmToggleSchedule}>
              {isSubmitting ? "Guardando..." : scheduleStatusConfirmation?.nextActive ? "Sí, activar" : "Sí, desactivar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export default Schedules;
