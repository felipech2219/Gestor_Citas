import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import { getEmployees, createEmployee } from "../services/employeesService";
import { getServices } from "../services/servicesService";
import DataStatus from "../components/common/DataStatus";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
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
import { Eye, Mail, Phone, Award, User, ExternalLink, PlusCircle, CheckCircle2, AlertCircle } from "lucide-react";

function Employees() {
  const { hasRole } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createdNotification, setCreatedNotification] = useState(null);
  const [createError, setCreateError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre: "",
      apellidos: "",
      email: "",
      password: "",
      telefono: "",
      especialidad: "",
      biografia: "",
      servicios: [],
    },
  });

  const fetchEmployeesData = useCallback(async () => {
    try {
      setLoading(true);
      const [empData, servData] = await Promise.all([
        getEmployees().catch(() => []),
        getServices().catch(() => []),
      ]);
      const empItems = Array.isArray(empData) ? empData : empData?.data || [];
      const servItems = Array.isArray(servData) ? servData : servData?.data || [];
      setEmployees(empItems);
      setAvailableServices(servItems);
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los empleados");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployeesData();
  }, [fetchEmployeesData]);

  const onSubmitCreate = async (data) => {
    setIsSubmitting(true);
    setCreateError(null);

    try {
      // Sanitizar IDs de servicios convirtiéndolos a números enteros
      const rawServicios = Array.isArray(data.servicios)
        ? data.servicios
        : data.servicios
        ? [data.servicios]
        : [];
      const sanitizedServices = rawServicios
        .map((s) => Number(s))
        .filter((n) => !isNaN(n));

      const payload = {
        nombre: data.nombre.trim(),
        apellido: data.apellidos.trim(),
        apellidos: data.apellidos.trim(),
        email: data.email.trim(),
        correo: data.email.trim(),
        password: data.password,
        telefono: data.telefono.trim(),
        especialidad: data.especialidad.trim(),
        biografia: data.biografia.trim(),
        servicios: sanitizedServices,
        serviciosIds: sanitizedServices,
        rol: "Entrenador",
        role: "Entrenador",
      };

      const result = await createEmployee(payload);
      const createdItem = result?.data || result || { ...payload, id: Date.now() };

      setEmployees((prev) => [createdItem, ...prev]);
      setCreatedNotification(`Entrenador/a "${data.nombre} ${data.apellidos}" registrado/a exitosamente.`);
      reset();
      setIsCreateOpen(false);
      fetchEmployeesData();
    } catch (err) {
      setCreateError(err.message || "Error al registrar el empleado");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Empleados</h1>
          <p className="text-gray-600 mt-1">
            Equipo de entrenadores y personal calificado del centro de entrenamiento.
          </p>
        </div>

        {hasRole(["Administrador"]) && (
          <Button onClick={() => setIsCreateOpen(true)} className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Crear Entrenador
          </Button>
        )}
      </div>

      {createdNotification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{createdNotification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Crear Entrenador */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Crear Nuevo Entrenador</DialogTitle>
            <DialogDescription>
              Registra los datos del entrenador y asigna los servicios que imparte. Validado con react-hook-form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="emp-nombre"
                  type="text"
                  placeholder="Ej. Roberto"
                  {...register("nombre", {
                    required: "El nombre es obligatorio",
                    minLength: {
                      value: 2,
                      message: "Debe tener al menos 2 caracteres",
                    },
                    maxLength: {
                      value: 50,
                      message: "No puede exceder 50 caracteres",
                    },
                  })}
                />
                {errors.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errors.nombre.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="emp-apellidos" className="block text-sm font-medium text-gray-700 mb-1">
                  Apellidos: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="emp-apellidos"
                  type="text"
                  placeholder="Ej. Silva Castro"
                  {...register("apellidos", {
                    required: "Los apellidos son obligatorios",
                    minLength: {
                      value: 2,
                      message: "Debe tener al menos 2 caracteres",
                    },
                    maxLength: {
                      value: 50,
                      message: "No puede exceder 50 caracteres",
                    },
                  })}
                />
                {errors.apellidos && (
                  <p className="text-xs text-red-600 mt-1">{errors.apellidos.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-email" className="block text-sm font-medium text-gray-700 mb-1">
                  Correo electrónico: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="emp-email"
                  type="email"
                  placeholder="entrenador@ejemplo.com"
                  {...register("email", {
                    required: "El correo electrónico es obligatorio",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Formato de correo inválido",
                    },
                  })}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="emp-password" className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña inicial: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="emp-password"
                  type="password"
                  placeholder="••••••••"
                  {...register("password", {
                    required: "La contraseña es obligatoria",
                    minLength: {
                      value: 6,
                      message: "Debe tener al menos 6 caracteres",
                    },
                    maxLength: {
                      value: 30,
                      message: "No puede exceder 30 caracteres",
                    },
                  })}
                />
                {errors.password && (
                  <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-telefono" className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="emp-telefono"
                  type="tel"
                  placeholder="Ej. 70112233"
                  {...register("telefono", {
                    required: "El teléfono es obligatorio",
                    pattern: {
                      value: /^[0-9+ -]{8,15}$/,
                      message: "Debe contener entre 8 y 15 dígitos numéricos",
                    },
                  })}
                />
                {errors.telefono && (
                  <p className="text-xs text-red-600 mt-1">{errors.telefono.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="emp-especialidad" className="block text-sm font-medium text-gray-700 mb-1">
                  Especialidad principal: <span className="text-red-500">*</span>
                </label>
                <Input
                  id="emp-especialidad"
                  type="text"
                  placeholder="Ej. Hipertrofia y Acondicionamiento Físico"
                  {...register("especialidad", {
                    required: "La especialidad es obligatoria",
                    minLength: {
                      value: 3,
                      message: "Debe tener al menos 3 caracteres",
                    },
                    maxLength: {
                      value: 60,
                      message: "No puede exceder 60 caracteres",
                    },
                  })}
                />
                {errors.especialidad && (
                  <p className="text-xs text-red-600 mt-1">{errors.especialidad.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="emp-biografia" className="block text-sm font-medium text-gray-700 mb-1">
                Biografía / Experiencia: <span className="text-red-500">*</span>
              </label>
              <textarea
                id="emp-biografia"
                rows={3}
                placeholder="Breve reseña sobre certificaciones, trayectoria y logros..."
                className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...register("biografia", {
                  required: "La biografía es obligatoria",
                  minLength: {
                    value: 10,
                    message: "Debe tener al menos 10 caracteres",
                  },
                  maxLength: {
                    value: 300,
                    message: "No puede exceder 300 caracteres",
                  },
                })}
              />
              {errors.biografia && (
                <p className="text-xs text-red-600 mt-1">{errors.biografia.message}</p>
              )}
            </div>

            {/* Asignación de servicios mediante checkboxes de selección múltiple */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Servicios asignados al entrenador:
              </label>
              <p className="text-xs text-gray-500 mb-2">
                Selecciona los servicios que el entrenador impartirá (obtenidos por GET):
              </p>

              {availableServices.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No hay servicios registrados previamente.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-200 rounded-md bg-gray-50">
                  {availableServices.map((service, index) => {
                    const servId = String(service.id || service._id || index + 1);
                    const servTitle = service.nombre || service.name || service.titulo || `Servicio #${servId}`;

                    return (
                      <label
                        key={servId}
                        className="flex items-center gap-2 p-1.5 rounded hover:bg-white text-xs font-medium text-gray-700 cursor-pointer border border-transparent hover:border-gray-200"
                      >
                        <input
                          type="checkbox"
                          value={servId}
                          className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          {...register("servicios")}
                        />
                        <span className="truncate">{servTitle}</span>
                      </label>
                    );
                  })}
                </div>
              )}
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
                {isSubmitting ? "Guardando..." : "Guardar Entrenador"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <DataStatus
        loading={loading}
        error={error}
        empty={employees.length === 0}
        loadingMessage="Cargando empleados..."
        emptyMessage="No hay empleados registrados en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {employees.map((employee, index) => {
            const fullName =
              [
                employee.nombre || employee.name,
                employee.apellido || employee.lastname || employee.apellidos,
              ]
                .filter(Boolean)
                .join(" ") || "Empleado sin nombre";

            const email = employee.email || employee.correo;
            const phone = employee.telefono || employee.phone;
            const role =
              employee.especialidad ||
              employee.specialty ||
              employee.rol ||
              employee.role ||
              employee.puesto;

            return (
              <Card
                key={employee.id || employee._id || index}
                className="flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {fullName}
                    </CardTitle>
                    {role && (
                      <Badge variant="info" className="shrink-0">
                        {role}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <div className="space-y-2 text-sm text-gray-600">
                    {email && (
                      <p className="flex items-center gap-2 break-all">
                        <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                        <span>{email}</span>
                      </p>
                    )}
                    {phone && (
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400 shrink-0" />
                        <span>{phone}</span>
                      </p>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t border-gray-100 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedEmployee(employee)}
                  >
                    <Eye className="w-4 h-4 mr-1.5" />
                    Vista rápida
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    className="flex-1"
                  >
                    <Link to={`/employees/${employee.id || employee._id || index + 1}`}>
                      <ExternalLink className="w-4 h-4 mr-1.5" />
                      Perfil
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </DataStatus>

      {/* Modal Dialog para detalle de empleado */}
      <Dialog
        open={Boolean(selectedEmployee)}
        onOpenChange={(open) => !open && setSelectedEmployee(null)}
      >
        {selectedEmployee && (
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {[
                    selectedEmployee.nombre || selectedEmployee.name,
                    selectedEmployee.apellido || selectedEmployee.lastname || selectedEmployee.apellidos,
                  ]
                    .filter(Boolean)
                    .join(" ") || "Perfil de Empleado"}
                </DialogTitle>
                <Badge variant="info">
                  {selectedEmployee.especialidad ||
                    selectedEmployee.specialty ||
                    selectedEmployee.rol ||
                    selectedEmployee.role ||
                    "Entrenador"}
                </Badge>
              </div>
              <DialogDescription>
                Información de contacto, especialidad y credenciales del profesional.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-2">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-2 text-sm">
                <p className="flex items-center gap-2 text-gray-700">
                  <User className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span className="font-semibold text-gray-900">Identificador:</span>
                  <span>#{selectedEmployee.id || selectedEmployee._id || "N/A"}</span>
                </p>

                {(selectedEmployee.email || selectedEmployee.correo) && (
                  <p className="flex items-center gap-2 text-gray-700">
                    <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-gray-900">Correo:</span>
                    <span>{selectedEmployee.email || selectedEmployee.correo}</span>
                  </p>
                )}

                {(selectedEmployee.telefono || selectedEmployee.phone) && (
                  <p className="flex items-center gap-2 text-gray-700">
                    <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-gray-900">Teléfono:</span>
                    <span>{selectedEmployee.telefono || selectedEmployee.phone}</span>
                  </p>
                )}

                {(selectedEmployee.especialidad || selectedEmployee.specialty) && (
                  <p className="flex items-center gap-2 text-gray-700">
                    <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-gray-900">Especialidad:</span>
                    <span>{selectedEmployee.especialidad || selectedEmployee.specialty}</span>
                  </p>
                )}
              </div>

              {(selectedEmployee.biografia || selectedEmployee.bio || selectedEmployee.descripcion) && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Biografía / Experiencia
                  </h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {selectedEmployee.biografia || selectedEmployee.bio || selectedEmployee.descripcion}
                  </p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedEmployee(null)}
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

export default Employees;