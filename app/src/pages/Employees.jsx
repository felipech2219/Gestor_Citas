import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import {
  getEmployees,
  createEmployee,
  updateEmployee,
  toggleEmployeeStatus,
} from "../services/employeesService";
import { getServices } from "../services/servicesService";
import { getSpecialties } from "../services/specialtiesService";
import DataStatus from "../components/common/DataStatus";
import RequiredMark from "../components/common/RequiredMark";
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
import {
  Eye,
  Mail,
  Phone,
  Award,
  User,
  ExternalLink,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Power,
  PowerOff,
} from "lucide-react";

function Employees() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(["Administrador"]);

  const [employees, setEmployees] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Modales
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  // Estados de feedback y carga
  const [notification, setNotification] = useState(null);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  // Formulario Crear
  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    reset: resetCreate,
    watch: watchCreate,
    formState: { errors: errorsCreate },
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
  const createValues = watchCreate();

  // Formulario Editar
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    reset: resetEdit,
    watch: watchEdit,
    formState: { errors: errorsEdit },
  } = useForm();
  const editValues = watchEdit();

  const fetchEmployeesData = useCallback(async () => {
    try {
      setLoading(true);
      const [empData, servData, specData] = await Promise.all([
        getEmployees(),
        getServices(),
        getSpecialties(),
      ]);
      const empItems = Array.isArray(empData) ? empData : empData?.data || [];
      const servItems = Array.isArray(servData) ? servData : servData?.data || [];
      const specItems = Array.isArray(specData) ? specData : specData?.data || [];
      setEmployees(empItems);
      setAvailableServices(servItems);
      setSpecialties(specItems);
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
    setFormError(null);

    try {
      const rawServicios = Array.isArray(data.servicios)
        ? data.servicios
        : data.servicios
        ? [data.servicios]
        : [];
      const sanitizedServices = rawServicios
        .map((s) => Number(s))
        .filter((n) => !isNaN(n));

      if (!sanitizedServices.length) throw new Error("Selecciona al menos un servicio.");
      const matchedSpec = specialties.find((s) => String(s.id) === String(data.especialidad));
      if (!matchedSpec) throw new Error("No se encontró la especialidad seleccionada.");
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("token");
      const call = async (url, options) => {
        const response = await fetch(`${apiUrl}${url}`, options);
        const result = await response.json();
        if (!response.ok && Array.isArray(result?.validationErrors)) {
          const details = result.validationErrors.map((issue) => `${issue.field}: ${issue.message}`).join("; ");
          throw new Error(`${result?.message || "Datos inválidos"}: ${details}`);
        }
        if (!response.ok) throw new Error(result?.message || "No se pudo completar la operación.");
        return result.data;
      };
      const roles = await call("/roles", { headers: { Authorization: `Bearer ${token}` } });
      const trainerRole = (roles || []).find((role) => role.nombre?.toLowerCase() === "empleado");
      if (!trainerRole) throw new Error("No existe el rol Empleado en el catálogo. Ejecute el seed de roles de la API.");
      const users = await call("/usuarios", { headers: { Authorization: `Bearer ${token}` } });
      let user = (users || []).find((item) => item.correo?.toLowerCase() === data.email.trim().toLowerCase());
      if (!user) {
        user = await call("/usuarios/registro", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre: data.nombre.trim(), primerApellido: data.apellidos.trim().split(/\s+/)[0], segundoApellido: data.apellidos.trim().split(/\s+/).slice(1).join(" ") || null, correo: data.email.trim(), telefono: data.telefono.trim(), password: data.password }),
        });
      }
      await call(`/usuarios/${user.id}`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nombre: user.nombre, primerApellido: user.primerApellido, segundoApellido: user.segundoApellido, correo: user.correo, telefono: user.telefono, rolId: trainerRole.id }),
      });
      await createEmployee({ usuarioId: user.id, especialidadId: matchedSpec.id, codigoEmpleado: `EMP-${String(user.id).padStart(3, "0")}`, descripcion: data.biografia.trim(), servicioIds: sanitizedServices });

      setNotification(`Entrenador/a "${data.nombre} ${data.apellidos}" registrado/a exitosamente.`);
      resetCreate();
      setIsCreateOpen(false);
      await fetchEmployeesData();
    } catch (err) {
      setFormError(err.message || "Error al registrar el empleado");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (employee) => {
    setEditingEmployee(employee);
    setFormError(null);

    const usr = employee.usuario || employee;
    const assignedIds = Array.isArray(employee.servicios)
      ? employee.servicios.map((s) => String(s.id || s._id))
      : [];

    const espNombre =
      employee.especialidad?.nombre ||
      (typeof employee.especialidad === "string" ? employee.especialidad : "") ||
      employee.specialty ||
      "";

    resetEdit({
      nombre: usr.nombre || employee.name || "",
      apellidos: [usr.primerApellido, usr.segundoApellido].filter(Boolean).join(" ") || employee.lastname || "",
      email: usr.correo || employee.email || "",
      telefono: usr.telefono || employee.phone || "",
      especialidad: espNombre,
      biografia: employee.descripcion || employee.biografia || employee.bio || "",
      servicios: assignedIds,
    });
  };

  const onSubmitEdit = async (data) => {
    if (!editingEmployee) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      const rawServicios = Array.isArray(data.servicios)
        ? data.servicios
        : data.servicios
        ? [data.servicios]
        : [];
      const sanitizedServices = rawServicios
        .map((s) => Number(s))
        .filter((n) => !isNaN(n));

      const targetId = editingEmployee.id || editingEmployee._id;

      // Especialidad id
      const matchedSpec = specialties.find(
        (s) => s.nombre?.toLowerCase() === data.especialidad?.trim().toLowerCase()
      );
      const especialidadId = matchedSpec ? matchedSpec.id : (editingEmployee.especialidadId || 1);

      const payload = {
        usuarioId: editingEmployee.usuarioId || editingEmployee.usuario?.id,
        especialidadId,
        codigoEmpleado: editingEmployee.codigoEmpleado || `EMP-${String(targetId).padStart(3, "0")}`,
        descripcion: data.biografia.trim(),
        servicioIds: sanitizedServices,
        servicios: sanitizedServices,
        nombre: data.nombre.trim(),
        apellidos: data.apellidos.trim(),
        telefono: data.telefono.trim(),
      };

      await updateEmployee(targetId, payload);

      setNotification(`Entrenador/a "${data.nombre}" actualizado/a correctamente.`);
      setEditingEmployee(null);
      await fetchEmployeesData();
    } catch (err) {
      setFormError(err.message || "Error al actualizar el entrenador");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (employee, e) => {
    e?.stopPropagation();
    const empId = employee.id || employee._id;
    if (!empId) return;

    const currentStatus = employee.activo !== false;
    const nextStatus = !currentStatus;

    try {
      setStatusLoadingId(empId);
      await toggleEmployeeStatus(empId, nextStatus);
      setNotification(`Entrenador ${nextStatus ? "activado" : "desactivado"} correctamente.`);
      await fetchEmployeesData();
    } catch (err) {
      setNotification(null);
      alert(err.message || "No se pudo cambiar el estado del entrenador");
    } finally {
      setStatusLoadingId(null);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Entrenadores</h1>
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

      {notification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{notification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Crear Entrenador */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => {
        setIsCreateOpen(open);
        if (!open) {
          setFormError(null);
          resetCreate();
        }
      }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Crear Nuevo Entrenador</DialogTitle>
            <DialogDescription>
              Registra los datos del entrenador y asigna los servicios que imparte. Validado con react-hook-form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitCreate(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre: <RequiredMark value={createValues.nombre} />
                </label>
                <Input
                  id="emp-nombre"
                  type="text"
                  placeholder="Ej. Roberto"
                  {...registerCreate("nombre", {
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
                {errorsCreate.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.nombre.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="emp-apellidos" className="block text-sm font-medium text-gray-700 mb-1">
                  Apellidos: <RequiredMark value={createValues.apellidos} />
                </label>
                <Input
                  id="emp-apellidos"
                  type="text"
                  placeholder="Ej. Silva Castro"
                  {...registerCreate("apellidos", {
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
                {errorsCreate.apellidos && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.apellidos.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-email" className="block text-sm font-medium text-gray-700 mb-1">
                  Correo electrónico: <RequiredMark value={createValues.email} />
                </label>
                <Input
                  id="emp-email"
                  type="email"
                  placeholder="entrenador@ejemplo.com"
                  {...registerCreate("email", {
                    required: "El correo electrónico es obligatorio",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Formato de correo inválido",
                    },
                  })}
                />
                {errorsCreate.email && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="emp-password" className="block text-sm font-medium text-gray-700 mb-1">
                  Contraseña inicial: <RequiredMark value={createValues.password} />
                </label>
                <Input
                  id="emp-password"
                  type="password"
                  placeholder="••••••••"
                  {...registerCreate("password", {
                    required: "La contraseña es obligatoria",
                    minLength: {
                      value: 8,
                      message: "Debe tener al menos 8 caracteres",
                    },
                    maxLength: {
                      value: 30,
                      message: "No puede exceder 30 caracteres",
                    },
                    validate: {
                      uppercase: (value) => /[A-Z]/.test(value) || "Debe incluir al menos una letra mayúscula",
                      lowercase: (value) => /[a-z]/.test(value) || "Debe incluir al menos una letra minúscula",
                      number: (value) => /[0-9]/.test(value) || "Debe incluir al menos un número",
                    },
                  })}
                />
                {errorsCreate.password && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.password.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="emp-telefono" className="block text-sm font-medium text-gray-700 mb-1">
                  Teléfono: <RequiredMark value={createValues.telefono} />
                </label>
                <Input
                  id="emp-telefono"
                  type="tel"
                  placeholder="Ej. 70112233"
                  {...registerCreate("telefono", {
                    required: "El teléfono es obligatorio",
                    pattern: {
                      value: /^[0-9+ -]{8,15}$/,
                      message: "Debe contener entre 8 y 15 dígitos numéricos",
                    },
                  })}
                />
                {errorsCreate.telefono && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.telefono.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="emp-especialidad" className="block text-sm font-medium text-gray-700 mb-1">
                  Especialidad principal: <RequiredMark value={createValues.especialidad} />
                </label>
                <select
                  id="emp-especialidad"
                  defaultValue=""
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs"
                  {...registerCreate("especialidad", { required: "La especialidad es obligatoria" })}
                >
                  <option value="" disabled>Selecciona una especialidad</option>
                  {specialties.map((specialty) => (
                    <option key={specialty.id} value={String(specialty.id)}>{specialty.nombre}</option>
                  ))}
                </select>
                {errorsCreate.especialidad && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.especialidad.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="emp-biografia" className="block text-sm font-medium text-gray-700 mb-1">
                Biografía / Experiencia: <RequiredMark value={createValues.biografia} />
              </label>
              <textarea
                id="emp-biografia"
                rows={3}
                placeholder="Breve reseña sobre certificaciones, trayectoria y logros..."
                className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...registerCreate("biografia", {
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
              {errorsCreate.biografia && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.biografia.message}</p>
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
                          {...registerCreate("servicios")}
                        />
                        <span className="truncate">{servTitle}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {formError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{formError}</AlertDescription>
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

      {/* Modal Dialog para Editar Entrenador (Administrador) */}
      <Dialog open={Boolean(editingEmployee)} onOpenChange={(open) => {
        if (!open) {
          setEditingEmployee(null);
          setFormError(null);
        }
      }}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Editar Entrenador</DialogTitle>
            <DialogDescription>
              Modifica los datos del profesional y reasigna los servicios que impartirá.
            </DialogDescription>
          </DialogHeader>

          {editingEmployee && (
            <form onSubmit={handleSubmitEdit(onSubmitEdit)} className="space-y-4 py-2" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-emp-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                    Nombre: <RequiredMark value={editValues.nombre} />
                  </label>
                  <Input
                    id="edit-emp-nombre"
                    type="text"
                    placeholder="Ej. Roberto"
                    {...registerEdit("nombre", {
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
                  {errorsEdit.nombre && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.nombre.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-emp-apellidos" className="block text-sm font-medium text-gray-700 mb-1">
                    Apellidos: <RequiredMark value={editValues.apellidos} />
                  </label>
                  <Input
                    id="edit-emp-apellidos"
                    type="text"
                    placeholder="Ej. Silva Castro"
                    {...registerEdit("apellidos", {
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
                  {errorsEdit.apellidos && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.apellidos.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-emp-telefono" className="block text-sm font-medium text-gray-700 mb-1">
                    Teléfono: <RequiredMark value={editValues.telefono} />
                  </label>
                  <Input
                    id="edit-emp-telefono"
                    type="tel"
                    placeholder="Ej. 70112233"
                    {...registerEdit("telefono", {
                      required: "El teléfono es obligatorio",
                      pattern: {
                        value: /^[0-9+ -]{8,15}$/,
                        message: "Debe contener entre 8 y 15 dígitos numéricos",
                      },
                    })}
                  />
                  {errorsEdit.telefono && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.telefono.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-emp-especialidad" className="block text-sm font-medium text-gray-700 mb-1">
                    Especialidad:
                  </label>
                  <Input
                    id="edit-emp-especialidad"
                    type="text"
                    placeholder="Ej. Hipertrofia y Acondicionamiento Físico"
                    {...registerEdit("especialidad")}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-emp-biografia" className="block text-sm font-medium text-gray-700 mb-1">
                  Biografía / Experiencia: <RequiredMark value={editValues.biografia} />
                </label>
                <textarea
                  id="edit-emp-biografia"
                  rows={3}
                  placeholder="Breve reseña sobre certificaciones, trayectoria y logros..."
                  className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("biografia", {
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
                {errorsEdit.biografia && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.biografia.message}</p>
                )}
              </div>

              {/* Asignación múltiple de servicios en edición */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Servicios asignados al entrenador:
                </label>
                <p className="text-xs text-gray-500 mb-2">
                  Selecciona los servicios que impartirá el profesional (selección múltiple):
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
                            {...registerEdit("servicios")}
                          />
                          <span className="truncate">{servTitle}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <DialogFooter className="pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setEditingEmployee(null)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Actualizando..." : "Actualizar Entrenador"}
                </Button>
              </DialogFooter>
            </form>
          )}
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
            const employeeUser = employee.usuario || {};
            const fullName =
              [
                employeeUser.nombre || employee.nombre || employee.name,
                [employeeUser.primerApellido, employeeUser.segundoApellido].filter(Boolean).join(" ") || employee.apellido || employee.lastname || employee.apellidos,
              ]
                .filter(Boolean)
                .join(" ") || "Empleado sin nombre";

            const email = employeeUser.correo || employee.email || employee.correo;
            const phone = employeeUser.telefono || employee.telefono || employee.phone;
            const role =
              employee.especialidad?.nombre ||
              (typeof employee.especialidad === "string" ? employee.especialidad : "") ||
              employee.specialty ||
              employee.rol ||
              employee.role ||
              employee.puesto;

            const isEmpActive = employee.activo !== false;
            const isTogglingThis = statusLoadingId === (employee.id || employee._id);

            return (
              <Card
                key={employee.id || employee._id || index}
                className={`flex flex-col justify-between hover:shadow-md transition-shadow ${
                  !isEmpActive ? "opacity-75 bg-gray-50 border-dashed" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {fullName}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isEmpActive ? (
                        <Badge variant="success" className="text-[10px]">
                          Activo
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">
                          Inactivo
                        </Badge>
                      )}
                      {role && (
                        <Badge variant="info">
                          {role}
                        </Badge>
                      )}
                    </div>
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

                <CardFooter className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                  <div className="flex w-full gap-2">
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
                  </div>

                  {isAdmin && (
                    <div className="flex w-full gap-2 pt-1 border-t border-gray-100">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        className="flex-1 text-xs"
                        onClick={() => handleOpenEdit(employee)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        Editar
                      </Button>
                      <Button
                        type="button"
                        variant={isEmpActive ? "outline" : "default"}
                        size="sm"
                        className={`flex-1 text-xs ${
                          isEmpActive
                            ? "text-red-600 border-red-200 hover:bg-red-50"
                            : "bg-green-600 hover:bg-green-700 text-white"
                        }`}
                        disabled={isTogglingThis}
                        onClick={(e) => handleToggleStatus(employee, e)}
                      >
                        {isEmpActive ? (
                          <>
                            <PowerOff className="w-3.5 h-3.5 mr-1" />
                            {isTogglingThis ? "Cambiando..." : "Desactivar"}
                          </>
                        ) : (
                          <>
                            <Power className="w-3.5 h-3.5 mr-1" />
                            {isTogglingThis ? "Cambiando..." : "Activar"}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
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
                    selectedEmployee.usuario?.nombre || selectedEmployee.nombre || selectedEmployee.name,
                    [selectedEmployee.usuario?.primerApellido, selectedEmployee.usuario?.segundoApellido].filter(Boolean).join(" ") || selectedEmployee.apellido || selectedEmployee.lastname || selectedEmployee.apellidos,
                  ]
                    .filter(Boolean)
                    .join(" ") || "Perfil de Empleado"}
                </DialogTitle>
                <Badge variant="info">
                  {selectedEmployee.especialidad?.nombre ||
                    (typeof selectedEmployee.especialidad === "string" ? selectedEmployee.especialidad : "") ||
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

                {(selectedEmployee.especialidad?.nombre || typeof selectedEmployee.especialidad === "string" || selectedEmployee.specialty) && (
                  <p className="flex items-center gap-2 text-gray-700">
                    <Award className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-semibold text-gray-900">Especialidad:</span>
                    <span>{selectedEmployee.especialidad?.nombre || (typeof selectedEmployee.especialidad === "string" ? selectedEmployee.especialidad : selectedEmployee.specialty)}</span>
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
