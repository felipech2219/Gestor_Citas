import { useState, useEffect } from "react";
import { getRestrictions, getRestrictionTypes, createRestriction } from "../services/restrictionsService";
import { getEmployees } from "../services/employeesService";
import { useAuth } from "../auth/useAuth";
import DataStatus from "../components/common/DataStatus";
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
import { Eye, ShieldAlert, Calendar, Clock, UserX, PlusCircle, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

function localToday() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function Restrictions() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(["Administrador"]);
  const [restrictions, setRestrictions] = useState([]);
  const [restrictionTypes, setRestrictionTypes] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRestriction, setSelectedRestriction] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [notification, setNotification] = useState(null);
  const [form, setForm] = useState({ tipoRestriccionId: "", empleadoId: "", fecha: localToday(), horaInicio: "08:00", horaFin: "17:00", todoElDia: true, motivo: "" });

  useEffect(() => {
    let isMounted = true;

    Promise.all([getRestrictions(), getRestrictionTypes(), getEmployees()])
      .then(([data, typesData, employeeData]) => {
        if (isMounted) {
          const items = Array.isArray(data) ? data : data?.data || [];
          setRestrictions(items);
          setRestrictionTypes(Array.isArray(typesData) ? typesData : typesData?.data || []);
          setEmployees(Array.isArray(employeeData) ? employeeData : employeeData?.data || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err.message || "Error al cargar las restricciones");
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setFormError(null);
    if (!form.tipoRestriccionId || !form.fecha || form.motivo.trim().length < 5) {
      setFormError("Completa el tipo, la fecha y un motivo de al menos 5 caracteres.");
      return;
    }
    if (!form.todoElDia && (!form.horaInicio || !form.horaFin || form.horaInicio >= form.horaFin)) {
      setFormError("Indica un rango horario válido; la hora de fin debe ser posterior a la de inicio.");
      return;
    }
    setIsSubmitting(true);
    try {
      await createRestriction({
        tipoRestriccionId: Number(form.tipoRestriccionId),
        empleadoId: form.empleadoId ? Number(form.empleadoId) : null,
        fecha: form.fecha,
        horaInicio: form.todoElDia ? null : form.horaInicio,
        horaFin: form.todoElDia ? null : form.horaFin,
        todoElDia: form.todoElDia,
        motivo: form.motivo.trim(),
      });
      const refreshed = await getRestrictions();
      setRestrictions(Array.isArray(refreshed) ? refreshed : refreshed?.data || []);
      setIsCreateOpen(false);
      setForm({ tipoRestriccionId: "", empleadoId: "", fecha: localToday(), horaInicio: "08:00", horaFin: "17:00", todoElDia: true, motivo: "" });
      setNotification("Restricción creada correctamente.");
    } catch (err) {
      setFormError(err.message || "No se pudo crear la restricción.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Restricciones</h1>
        <p className="text-gray-600 mt-1">
          Bloqueos de agenda, ausencias e indisponibilidades de los entrenadores.
        </p>
        </div>
        {isAdmin && <Button onClick={() => { setFormError(null); setIsCreateOpen(true); }}><PlusCircle className="w-4 h-4 mr-1.5" />Agregar restricción</Button>}
      </div>

      {notification && <Alert variant="success" className="mb-5"><AlertDescription>{notification}</AlertDescription></Alert>}

      <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) setFormError(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Agregar restricción</DialogTitle><DialogDescription>Bloquea un día completo o un rango horario para un entrenador o para todo el equipo.</DialogDescription></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 py-2">
            <div><label className="block text-sm font-medium mb-1" htmlFor="restriction-type">Tipo de restricción</label><select id="restriction-type" required value={form.tipoRestriccionId} onChange={(e) => setForm((v) => ({ ...v, tipoRestriccionId: e.target.value }))} className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"><option value="">Selecciona un tipo</option>{restrictionTypes.map((type) => <option key={type.id} value={type.id}>{type.nombre}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1" htmlFor="restriction-employee">Entrenador</label><select id="restriction-employee" value={form.empleadoId} onChange={(e) => setForm((v) => ({ ...v, empleadoId: e.target.value }))} className="h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm"><option value="">Todos los entrenadores</option>{employees.map((employee) => <option key={employee.id || employee._id} value={employee.id || employee._id}>{[employee.usuario?.nombre || employee.nombre, employee.usuario?.primerApellido || employee.apellido || employee.apellidos].filter(Boolean).join(" ") || `Entrenador #${employee.id || employee._id}`}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1" htmlFor="restriction-date">Fecha</label><Input id="restriction-date" type="date" min={localToday()} required value={form.fecha} onChange={(e) => setForm((v) => ({ ...v, fecha: e.target.value }))} /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.todoElDia} onChange={(e) => setForm((v) => ({ ...v, todoElDia: e.target.checked }))} />Bloquear todo el día</label>
            {!form.todoElDia && <div className="grid grid-cols-2 gap-3"><div><label className="block text-sm font-medium mb-1" htmlFor="restriction-start">Hora de inicio</label><Input id="restriction-start" type="time" required value={form.horaInicio} onChange={(e) => setForm((v) => ({ ...v, horaInicio: e.target.value }))} /></div><div><label className="block text-sm font-medium mb-1" htmlFor="restriction-end">Hora de fin</label><Input id="restriction-end" type="time" required value={form.horaFin} onChange={(e) => setForm((v) => ({ ...v, horaFin: e.target.value }))} /></div></div>}
            <div><label className="block text-sm font-medium mb-1" htmlFor="restriction-reason">Motivo</label><textarea id="restriction-reason" required minLength={5} maxLength={255} value={form.motivo} onChange={(e) => setForm((v) => ({ ...v, motivo: e.target.value }))} className="min-h-20 w-full rounded-md border border-gray-300 px-3 py-2 text-sm" placeholder="Describe el motivo del bloqueo" /></div>
            {formError && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{formError}</AlertDescription></Alert>}
            <DialogFooter className="pt-3 border-t"><Button type="button" variant="outline" disabled={isSubmitting} onClick={() => setIsCreateOpen(false)}>Cancelar</Button><Button type="submit" disabled={isSubmitting || restrictionTypes.length === 0}>{isSubmitting ? "Guardando..." : "Guardar restricción"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DataStatus
        loading={loading}
        error={error}
        empty={restrictions.length === 0}
        loadingMessage="Cargando restricciones..."
        emptyMessage="No hay restricciones registradas en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {restrictions.map((restriction, index) => {
            const reason =
              restriction.motivo ||
              restriction.reason ||
              restriction.descripcion ||
              restriction.description ||
              "Restricción de horario";

            const date =
              restriction.fecha ||
              restriction.date ||
              restriction.fechaInicio;
            const startTime =
              restriction.horaInicio ||
              restriction.hora_inicio ||
              restriction.startTime;
            const endTime =
              restriction.horaFin ||
              restriction.hora_fin ||
              restriction.endTime;
            const restrictionEmployeeId = restriction.empleadoId ?? restriction.empleado?.id ?? restriction.employeeId;
            const matchedEmployee = employees.find(
              (employee) => String(employee.id ?? employee._id) === String(restrictionEmployeeId)
            );
            const employeeName = restrictionEmployeeId == null
              ? "Todos los entrenadores"
              : [
                  restriction.empleado?.usuario?.nombre || restriction.empleado?.nombre || restriction.empleado?.name,
                  restriction.empleado?.usuario?.primerApellido || restriction.empleado?.apellido || restriction.empleado?.apellidos,
                ].filter(Boolean).join(" ") ||
                restriction.empleadoNombre ||
                restriction.employee?.name ||
                [
                  matchedEmployee?.usuario?.nombre || matchedEmployee?.nombre,
                  matchedEmployee?.usuario?.primerApellido || matchedEmployee?.apellido || matchedEmployee?.apellidos,
                ].filter(Boolean).join(" ") ||
                `Empleado #${restrictionEmployeeId}`;

            return (
              <Card
                key={restriction.id || restriction._id || index}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                      {reason}
                    </CardTitle>
                    <Badge variant="warning" className="shrink-0">
                      Bloqueo
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <div className="space-y-2 text-sm text-gray-600">
                    {date && (
                      <p className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
                        <span>{date}</span>
                      </p>
                    )}

                    {(startTime || endTime) && (
                      <p className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                        <span>{startTime || "--:--"} - {endTime || "--:--"}</span>
                      </p>
                    )}

                    {(
                      <p className="flex items-center gap-2">
                        <UserX className="w-4 h-4 text-gray-400 shrink-0" />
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
                    onClick={() => setSelectedRestriction(restriction)}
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

      {/* Modal Dialog para detalle de restricción */}
      <Dialog
        open={Boolean(selectedRestriction)}
        onOpenChange={(open) => !open && setSelectedRestriction(null)}
      >
        {selectedRestriction && (
          <DialogContent className="max-w-md">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {selectedRestriction.motivo ||
                    selectedRestriction.reason ||
                    selectedRestriction.descripcion ||
                    "Detalle de Restricción"}
                </DialogTitle>
                <Badge variant="warning">
                  Bloqueo de Agenda
                </Badge>
              </div>
              <DialogDescription>
                Información del bloqueo para evitar traslape o reservas no disponibles.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-medium">Motivo:</span>
                  <span className="font-semibold text-gray-800">
                    {selectedRestriction.motivo || selectedRestriction.reason || selectedRestriction.descripcion || "Restricción de horario"}
                  </span>
                </div>

                {(selectedRestriction.fecha || selectedRestriction.date) && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-medium">Fecha:</span>
                    <span className="font-semibold text-gray-800">
                      {selectedRestriction.fecha || selectedRestriction.date}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-medium">Horario bloqueado:</span>
                  <span className="font-semibold text-amber-700">
                    {selectedRestriction.horaInicio || selectedRestriction.hora_inicio || "--:--"} - {selectedRestriction.horaFin || selectedRestriction.hora_fin || "--:--"}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                  <span className="text-gray-500 font-medium">Entrenador afectado:</span>
                  <span className="font-semibold text-gray-900">
                    {(() => {
                      const employeeId = selectedRestriction.empleadoId ?? selectedRestriction.empleado?.id ?? selectedRestriction.employeeId;
                      const matchedEmployee = employees.find(
                        (employee) => String(employee.id ?? employee._id) === String(employeeId)
                      );
                      return employeeId == null
                        ? "Todos los entrenadores"
                        : [
                            selectedRestriction.empleado?.usuario?.nombre || selectedRestriction.empleado?.nombre || selectedRestriction.empleado?.name,
                            selectedRestriction.empleado?.usuario?.primerApellido || selectedRestriction.empleado?.apellido || selectedRestriction.empleado?.apellidos,
                          ].filter(Boolean).join(" ") ||
                          selectedRestriction.empleadoNombre ||
                          selectedRestriction.entrenador ||
                          [
                            matchedEmployee?.usuario?.nombre || matchedEmployee?.nombre,
                            matchedEmployee?.usuario?.primerApellido || matchedEmployee?.apellido || matchedEmployee?.apellidos,
                          ].filter(Boolean).join(" ") ||
                          `ID #${employeeId}`;
                    })()}
                  </span>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedRestriction(null)}
              >
                Cerrar
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}

export default Restrictions;
