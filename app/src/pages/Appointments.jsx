import { useState, useEffect, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import { getAppointments, createAppointment } from "../services/appointmentsService";
import { getServices } from "../services/servicesService";
import { getExtras } from "../services/extrasService";
import { getEmployees } from "../services/employeesService";
import { getClients } from "../services/clientsService";
import DataStatus from "../components/common/DataStatus";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  CalendarDays,
  PlusCircle,
  Clock,
  DollarSign,
  User,
  Dumbbell,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

function Appointments() {
  const { hasRole } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [extras, setExtras] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [clients, setClients] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createError, setCreateError] = useState(null);
  const [createdNotification, setCreatedNotification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      clienteId: "",
      clienteNombreManual: "",
      servicioId: "",
      empleadoId: "",
      fecha: "",
      hora: "",
      adicionales: [],
    },
  });

  const selectedServicioId = watch("servicioId");
  const selectedAdicionales = watch("adicionales") || [];

  // Cálculo automático del costo total y duración total
  const selectedServiceObj = useMemo(() => {
    return services.find(
      (s) => String(s.id || s._id) === String(selectedServicioId)
    );
  }, [services, selectedServicioId]);

  const selectedExtrasObjs = useMemo(() => {
    const ids = Array.isArray(selectedAdicionales)
      ? selectedAdicionales
      : [selectedAdicionales];
    return extras.filter((ex) => ids.map(String).includes(String(ex.id || ex._id)));
  }, [extras, selectedAdicionales]);

  const { totalCost, totalDuration } = useMemo(() => {
    let cost = 0;
    let duration = 0;

    if (selectedServiceObj) {
      cost += Number(selectedServiceObj.precio ?? selectedServiceObj.price ?? 0);
      duration += Number(selectedServiceObj.duracion ?? selectedServiceObj.duration ?? 0);
    }

    selectedExtrasObjs.forEach((extra) => {
      cost += Number(extra.precio ?? extra.price ?? 0);
      duration += Number(extra.duracion ?? extra.duration ?? 0);
    });

    return { totalCost: cost, totalDuration: duration };
  }, [selectedServiceObj, selectedExtrasObjs]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [appRes, servRes, extRes, empRes, cliRes] = await Promise.all([
        getAppointments().catch(() => []),
        getServices().catch(() => []),
        getExtras().catch(() => []),
        getEmployees().catch(() => []),
        getClients().catch(() => []),
      ]);

      setAppointments(Array.isArray(appRes) ? appRes : appRes?.data || []);
      setServices(Array.isArray(servRes) ? servRes : servRes?.data || []);
      setExtras(Array.isArray(extRes) ? extRes : extRes?.data || []);
      setEmployees(Array.isArray(empRes) ? empRes : empRes?.data || []);
      setClients(Array.isArray(cliRes) ? cliRes : cliRes?.data || []);
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar las citas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onSubmitCreate = async (data) => {
    setIsSubmitting(true);
    setCreateError(null);

    try {
      const selectedClient = clients.find(
        (c) => String(c.id || c._id) === String(data.clienteId)
      );
      const selectedEmp = employees.find(
        (e) => String(e.id || e._id) === String(data.empleadoId)
      );

      const clientDisplayName =
        selectedClient?.nombre ||
        selectedClient?.name ||
        data.clienteNombreManual ||
        `Cliente #${data.clienteId || "General"}`;

      const payload = {
        clienteId: data.clienteId || undefined,
        clienteNombre: clientDisplayName,
        servicioId: data.servicioId,
        servicioNombre: selectedServiceObj?.nombre || selectedServiceObj?.name || "Servicio",
        empleadoId: data.empleadoId,
        empleadoNombre: selectedEmp
          ? [selectedEmp.nombre || selectedEmp.name, selectedEmp.apellido || selectedEmp.lastname]
              .filter(Boolean)
              .join(" ")
          : undefined,
        fecha: data.fecha,
        hora: data.hora,
        adicionales: data.adicionales || [],
        costoTotal: totalCost,
        duracionTotal: totalDuration,
        estado: "Programada",
      };

      const result = await createAppointment(payload);
      const createdItem = result?.data || result || { ...payload, id: Date.now() };

      setAppointments((prev) => [createdItem, ...prev]);
      setCreatedNotification(`Cita programada con éxito para ${clientDisplayName}.`);
      reset();
      setIsCreateOpen(false);
      fetchData();
    } catch (err) {
      setCreateError(err.message || "Error al registrar la cita");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Citas</h1>
          <p className="text-gray-600 mt-1">
            Gestión y primera versión de creación de citas de entrenamiento personal.
          </p>
        </div>

        {hasRole(["Administrador", "Cliente"]) && (
          <Button onClick={() => setIsCreateOpen(true)} className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Nueva Cita
          </Button>
        )}
      </div>

      {createdNotification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{createdNotification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Creación de Citas */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Agendar Nueva Cita</DialogTitle>
            <DialogDescription>
              Selecciona el cliente, servicio principal, adicionales, entrenador, fecha y hora. El costo y duración se calcularán automáticamente.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            {/* Selección de Cliente */}
            <div>
              <label htmlFor="cita-cliente" className="block text-sm font-medium text-gray-700 mb-1">
                Cliente: <span className="text-red-500">*</span>
              </label>
              {clients.length > 0 ? (
                <select
                  id="cita-cliente"
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...register("clienteId", {
                    required: "Debes seleccionar un cliente",
                  })}
                >
                  <option value="">-- Seleccionar cliente --</option>
                  {clients.map((c) => (
                    <option key={c.id || c._id} value={c.id || c._id}>
                      {[c.nombre || c.name, c.apellido || c.apellidos || c.lastname]
                        .filter(Boolean)
                        .join(" ")} ({c.correo || c.email || "Cliente"})
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  id="cita-cliente"
                  type="text"
                  placeholder="Nombre completo del cliente"
                  {...register("clienteNombreManual", {
                    required: "Ingresa el nombre del cliente",
                  })}
                />
              )}
              {errors.clienteId && (
                <p className="text-xs text-red-600 mt-1">{errors.clienteId.message}</p>
              )}
              {errors.clienteNombreManual && (
                <p className="text-xs text-red-600 mt-1">{errors.clienteNombreManual.message}</p>
              )}
            </div>

            {/* Servicio Principal */}
            <div>
              <label htmlFor="cita-servicio" className="block text-sm font-medium text-gray-700 mb-1">
                Servicio Principal: <span className="text-red-500">*</span>
              </label>
              <select
                id="cita-servicio"
                className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...register("servicioId", {
                  required: "El servicio principal es obligatorio",
                })}
              >
                <option value="">-- Seleccionar servicio principal --</option>
                {services.map((s) => (
                  <option key={s.id || s._id} value={s.id || s._id}>
                    {s.nombre || s.name || s.titulo} — ${s.precio ?? s.price ?? 0} ({s.duracion ?? s.duration ?? 0} min)
                  </option>
                ))}
              </select>
              {errors.servicioId && (
                <p className="text-xs text-red-600 mt-1">{errors.servicioId.message}</p>
              )}
            </div>

            {/* Servicios Adicionales */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Servicios Adicionales (Opcional):
              </label>
              {extras.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No hay servicios adicionales registrados.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto p-2 border border-gray-200 rounded-md bg-gray-50">
                  {extras.map((ex) => {
                    const exId = String(ex.id || ex._id);
                    const title = ex.nombre || ex.name || ex.titulo;
                    const price = ex.precio ?? ex.price ?? 0;
                    const dur = ex.duracion ?? ex.duration ?? 0;

                    return (
                      <label
                        key={exId}
                        className="flex items-center gap-2 p-1.5 rounded hover:bg-white text-xs font-medium text-gray-700 cursor-pointer border border-transparent hover:border-gray-200"
                      >
                        <input
                          type="checkbox"
                          value={exId}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          {...register("adicionales")}
                        />
                        <span className="truncate">
                          {title} (+${price} / +{dur}m)
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Empleado / Entrenador */}
            <div>
              <label htmlFor="cita-empleado" className="block text-sm font-medium text-gray-700 mb-1">
                Entrenador / Empleado: <span className="text-red-500">*</span>
              </label>
              <select
                id="cita-empleado"
                className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...register("empleadoId", {
                  required: "Debes asignar un entrenador",
                })}
              >
                <option value="">-- Seleccionar entrenador --</option>
                {employees.map((emp) => (
                  <option key={emp.id || emp._id} value={emp.id || emp._id}>
                    {[emp.nombre || emp.name, emp.apellido || emp.lastname].filter(Boolean).join(" ")}
                    {emp.especialidad ? ` (${emp.especialidad})` : ""}
                  </option>
                ))}
              </select>
              {errors.empleadoId && (
                <p className="text-xs text-red-600 mt-1">{errors.empleadoId.message}</p>
              )}
            </div>

            {/* Fecha y Hora */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cita-fecha" className="block text-sm font-medium text-gray-700 mb-1">
                  Fecha: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="cita-fecha"
                  type="date"
                  {...register("fecha", {
                    required: "La fecha es obligatoria",
                  })}
                />
                {errors.fecha && (
                  <p className="text-xs text-red-600 mt-1">{errors.fecha.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="cita-hora" className="block text-sm font-medium text-gray-700 mb-1">
                  Hora: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="cita-hora"
                  type="time"
                  {...register("hora", {
                    required: "La hora es obligatoria",
                  })}
                />
                {errors.hora && (
                  <p className="text-xs text-red-600 mt-1">{errors.hora.message}</p>
                )}
              </div>
            </div>

            {/* Resumen con cálculo automático */}
            <div className="p-4 bg-indigo-50/70 border border-indigo-100 rounded-lg space-y-2">
              <h4 className="text-xs font-semibold text-indigo-950 uppercase tracking-wider">
                Cálculo Automático
              </h4>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-indigo-600" />
                  Costo Total Estimado:
                </span>
                <span className="font-bold text-indigo-700 text-base">
                  ${totalCost.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Duración Total Estimada:
                </span>
                <span className="font-bold text-gray-800">
                  {totalDuration} minutos
                </span>
              </div>
              <p className="text-2xs text-gray-500 pt-1 border-t border-indigo-100">
                Suma calculada del servicio principal y los servicios adicionales seleccionados.
              </p>
            </div>

            {createError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{createError}</AlertDescription>
              </Alert>
            )}

            <DialogFooter className="pt-4 border-t border-gray-100">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} disabled={isSubmitting}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Agendando..." : "Guardar Cita"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Listado de Citas */}
      <DataStatus
        loading={loading}
        error={error}
        empty={appointments.length === 0}
        loadingMessage="Cargando citas..."
        emptyMessage="No hay citas agendadas en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map((item, index) => {
            const clientName =
              item.cliente?.nombre ||
              item.clienteNombre ||
              item.clientName ||
              "Cliente";

            const serviceName =
              item.servicio?.nombre ||
              item.servicioNombre ||
              item.serviceName ||
              "Entrenamiento Personal";

            const employeeName =
              item.empleado?.nombre ||
              item.empleadoNombre ||
              item.employeeName ||
              (item.empleadoId ? `Entrenador #${item.empleadoId}` : "Por asignar");

            const cost = item.costoTotal ?? item.totalCost ?? item.precio ?? 0;
            const duration = item.duracionTotal ?? item.totalDuration ?? item.duracion ?? 0;
            const status = item.estado || item.status || "Programada";

            return (
              <Card
                key={item.id || item._id || index}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base font-semibold flex items-center gap-2 text-gray-900">
                      <CalendarDays className="w-4 h-4 text-indigo-600" />
                      {serviceName}
                    </CardTitle>
                    <Badge variant="outline" className="text-xs bg-indigo-50 text-indigo-700 border-indigo-200">
                      {status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 flex-1 text-sm text-gray-600">
                  <div className="space-y-1">
                    <p className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-gray-400" />
                      <span>Cliente:</span>
                      <strong className="text-gray-800">{clientName}</strong>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Dumbbell className="w-3.5 h-3.5 text-gray-400" />
                      <span>Entrenador:</span>
                      <span className="text-gray-800">{employeeName}</span>
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-100 space-y-1 text-xs">
                    {(item.fecha || item.date) && (
                      <p className="flex items-center gap-1 text-gray-600">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>Fecha: {item.fecha || item.date} {item.hora ? `a las ${item.hora}` : ""}</span>
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-medium text-gray-700">Duración: {duration} min</span>
                      <span className="font-bold text-indigo-600 text-sm">
                        ${Number(cost).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </DataStatus>
    </section>
  );
}

export default Appointments;