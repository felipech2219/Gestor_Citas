import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { useAuth } from "../auth/useAuth";
import {
  getServices,
  createService,
  updateService,
  toggleServiceStatus,
  uploadImage,
} from "../services/servicesService";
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
import ImageUpload from "@/components/common/ImageUpload";
import {
  Eye,
  Clock,
  DollarSign,
  ExternalLink,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  Pencil,
  Power,
  PowerOff,
} from "lucide-react";

function Services() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(["Administrador"]);

  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [specialtiesError, setSpecialtiesError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [selectedService, setSelectedService] = useState(null);

  // Estados de Modales
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // Feedback y carga
  const [notification, setNotification] = useState(null);
  const [formError, setFormError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusLoadingId, setStatusLoadingId] = useState(null);

  // Archivos físicos subidos temporalmente para enviar al endpoint de imágenes
  const [createImageFile, setCreateImageFile] = useState(null);
  const [editImageFile, setEditImageFile] = useState(null);

  // Formulario Crear
  const {
    register: registerCreate,
    handleSubmit: handleSubmitCreate,
    control: controlCreate,
    reset: resetCreate,
    watch: watchCreate,
    formState: { errors: errorsCreate },
  } = useForm({
    defaultValues: {
      nombre: "",
      especialidadId: "",
      descripcion: "",
      precio: "",
      duracion: "",
      imagen: null,
    },
  });
  const createValues = watchCreate();

  // Formulario Editar
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEdit,
    control: controlEdit,
    reset: resetEdit,
    watch: watchEdit,
    formState: { errors: errorsEdit },
  } = useForm();
  const editValues = watchEdit();

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const [servicesResult, specialtiesResult] = await Promise.allSettled([
        getServices(),
        getSpecialties(),
      ]);

      const servicesRes = servicesResult.status === "fulfilled" ? servicesResult.value : [];
      const specialtiesRes = specialtiesResult.status === "fulfilled" ? specialtiesResult.value : [];

      const items = Array.isArray(servicesRes) ? servicesRes : servicesRes?.data || [];
      const specItems = Array.isArray(specialtiesRes)
        ? specialtiesRes
        : Array.isArray(specialtiesRes?.data)
          ? specialtiesRes.data
          : [];

      setServices(items);
      setSpecialties(specItems);
      setSpecialtiesError(
        specialtiesResult.status === "rejected"
          ? specialtiesResult.reason?.message || "No se pudieron cargar las especialidades."
          : specItems.length === 0
            ? "No hay especialidades activas disponibles."
            : null
      );
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los servicios");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  const onSubmitCreate = async (data) => {
    setIsSubmitting(true);
    setFormError(null);

    try {
      let finalImageName = null;

      // 1. Si se cargó un archivo físico de imagen, subirlo primero a /images/upload
      if (createImageFile) {
        const uploadRes = await uploadImage(createImageFile);
        finalImageName = uploadRes?.fileName || uploadRes?.data?.fileName || null;
      }

      // 2. Resolver especialidad válida (especialidadId numérico)
      const parsedSpecId = Number(data.especialidadId);
      if (!parsedSpecId || !specialties.some((specialty) => Number(specialty.id) === parsedSpecId)) {
        throw new Error("Selecciona una especialidad válida antes de guardar.");
      }

      const payload = {
        nombre: data.nombre.trim(),
        descripcion: data.descripcion.trim(),
        precioBase: Number(data.precio),
        duracionMinutos: Number(data.duracion),
        especialidadId: parsedSpecId,
        imagen: finalImageName,
      };

      await createService(payload);

      setNotification(`Servicio "${data.nombre}" creado exitosamente.`);
      resetCreate();
      setCreateImageFile(null);
      setIsCreateOpen(false);
      await fetchServices();
    } catch (err) {
      setFormError(err.message || "Error al guardar el servicio");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (service) => {
    setEditingService(service);
    setFormError(null);
    setEditImageFile(null);

    const price = service.precioBase ?? service.precio ?? service.price ?? "";
    const duration = service.duracionMinutos ?? service.duracion ?? service.duration ?? "";
    const specId = service.especialidadId ?? service.especialidad?.id ?? "";
    const imgName = service.imagen ?? service.imagenUrl ?? null;

    resetEdit({
      nombre: service.nombre || service.name || "",
      especialidadId: String(specId),
      descripcion: service.descripcion || service.description || "",
      precio: String(price),
      duracion: String(duration),
      imagen: imgName,
    });
  };

  const onSubmitEdit = async (data) => {
    if (!editingService) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      let finalImageName = editingService.imagen || null;

      // Si seleccionó una imagen nueva, subirla pasando previousFileName para limpieza
      if (editImageFile) {
        const uploadRes = await uploadImage(editImageFile, editingService.imagen || null);
        finalImageName = uploadRes?.fileName || uploadRes?.data?.fileName || null;
      }

      const parsedSpecId = Number(data.especialidadId);
      if (!parsedSpecId || !specialties.some((specialty) => Number(specialty.id) === parsedSpecId)) {
        throw new Error("Selecciona una especialidad válida antes de guardar.");
      }

      const payload = {
        nombre: data.nombre.trim(),
        descripcion: data.descripcion.trim(),
        precioBase: Number(data.precio),
        duracionMinutos: Number(data.duracion),
        especialidadId: parsedSpecId,
        imagen: finalImageName,
      };

      const targetId = editingService.id || editingService._id;
      await updateService(targetId, payload);

      setNotification(`Servicio "${data.nombre}" actualizado correctamente.`);
      setEditingService(null);
      setEditImageFile(null);
      await fetchServices();
    } catch (err) {
      setFormError(err.message || "Error al actualizar el servicio");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (service, e) => {
    e?.stopPropagation();
    const serviceId = service.id || service._id;
    if (!serviceId) return;

    const currentStatus = service.activo !== false;
    const nextStatus = !currentStatus;

    try {
      setStatusLoadingId(serviceId);
      await toggleServiceStatus(serviceId, nextStatus);
      setNotification(`Servicio ${nextStatus ? "activado" : "desactivado"} correctamente.`);
      await fetchServices();
    } catch (err) {
      setNotification(null);
      alert(err.message || "No se pudo cambiar el estado del servicio");
    } finally {
      setStatusLoadingId(null);
    }
  };

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Servicios</h1>
          <p className="text-gray-600 mt-1">
            Servicios de entrenamiento personal disponibles en nuestro centro.
          </p>
        </div>

        {hasRole(["Administrador"]) && (
          <Button onClick={() => setIsCreateOpen(true)} className="self-start sm:self-auto">
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Crear Servicio
          </Button>
        )}
      </div>

      {notification && (
        <Alert variant="success" className="mb-6">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{notification}</AlertDescription>
        </Alert>
      )}

      {/* Modal Dialog para Crear Servicio */}
      <Dialog open={isCreateOpen} onOpenChange={(open) => {
        setIsCreateOpen(open);
        if (!open) {
          setFormError(null);
          resetCreate();
          setCreateImageFile(null);
        }
      }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Crear Nuevo Servicio</DialogTitle>
            <DialogDescription>
              Completa los datos del servicio de entrenamiento. Las validaciones se gestionan con react-hook-form.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitCreate(onSubmitCreate)} className="space-y-4 py-2" noValidate>
            <div>
              <label htmlFor="serv-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del servicio: <RequiredMark value={createValues.nombre} />
              </label>
              <Input
                id="serv-nombre"
                type="text"
                placeholder="Ej. Entrenamiento Funcional"
                {...registerCreate("nombre", {
                  required: "El nombre del servicio es obligatorio",
                  minLength: {
                    value: 3,
                    message: "Debe tener al menos 3 caracteres",
                  },
                  maxLength: {
                    value: 120,
                    message: "No puede exceder 120 caracteres",
                  },
                })}
              />
              {errorsCreate.nombre && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.nombre.message}</p>
              )}
            </div>

            <div>
                <label htmlFor="serv-especialidad" className="block text-sm font-medium text-gray-700 mb-1">
                  Especialidad: <RequiredMark value={createValues.especialidadId} />
                </label>
                <select
                  id="serv-especialidad"
                  className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600 cursor-pointer"
                  disabled={specialties.length === 0}
                  {...registerCreate("especialidadId", {
                    required: "La especialidad es obligatoria",
                  })}
                >
                  <option value="">{specialties.length ? "Selecciona una especialidad" : "No hay especialidades disponibles"}</option>
                  {specialties.map((spec) => (
                    <option key={spec.id} value={spec.id}>
                      {spec.nombre}
                    </option>
                  ))}
                </select>
                {specialtiesError && (
                  <p className="text-xs text-amber-700 mt-1" role="status">{specialtiesError}</p>
                )}
                {errorsCreate.especialidadId && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.especialidadId.message}</p>
                )}
              </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="serv-precio" className="block text-sm font-medium text-gray-700 mb-1">
                  Precio base ($): <RequiredMark value={createValues.precio} />
                </label>
                <Input
                  id="serv-precio"
                  type="number"
                  step="0.01"
                  placeholder="Ej. 15000"
                  {...registerCreate("precio", {
                    required: "El precio es obligatorio",
                    min: {
                      value: 0.01,
                      message: "El precio debe ser mayor a 0",
                    },
                    max: {
                      value: 99999999.99,
                      message: "El precio excede el límite permitido",
                    },
                  })}
                />
                {errorsCreate.precio && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.precio.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="serv-duracion" className="block text-sm font-medium text-gray-700 mb-1">
                  Duración (minutos): <RequiredMark value={createValues.duracion} />
                </label>
                <Input
                  id="serv-duracion"
                  type="number"
                  placeholder="Ej. 60"
                  {...registerCreate("duracion", {
                    required: "La duración es obligatoria",
                    min: {
                      value: 15,
                      message: "La duración mínima es de 15 minutos",
                    },
                    max: {
                      value: 480,
                      message: "La duración máxima es de 480 minutos",
                    },
                  })}
                />
                {errorsCreate.duracion && (
                  <p className="text-xs text-red-600 mt-1">{errorsCreate.duracion.message}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="serv-descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                Descripción: <RequiredMark value={createValues.descripcion} />
              </label>
              <textarea
                id="serv-descripcion"
                rows={3}
                placeholder="Describe los objetivos y detalles de la sesión..."
                className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                {...registerCreate("descripcion", {
                  required: "La descripción es obligatoria",
                  minLength: {
                    value: 10,
                    message: "La descripción debe tener al menos 10 caracteres",
                  },
                  maxLength: {
                    value: 500,
                    message: "La descripción no puede exceder 500 caracteres",
                  },
                })}
              />
              {errorsCreate.descripcion && (
                <p className="text-xs text-red-600 mt-1">{errorsCreate.descripcion.message}</p>
              )}
            </div>

            {/* Componente reutilizable de carga de imagen integrado con Controller */}
            <div>
              <Controller
                name="imagen"
                control={controlCreate}
                render={({ field }) => (
                  <ImageUpload
                    id="create-service-image"
                    label="Fotografía ilustrativa del servicio (opcional)"
                    value={field.value}
                    maxSizeMB={2}
                    onChange={(file, previewUrl) => {
                      setCreateImageFile(file);
                      field.onChange(previewUrl);
                    }}
                  />
                )}
              />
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
              <Button type="submit" disabled={isSubmitting || specialties.length === 0}>
                {isSubmitting ? "Guardando..." : "Guardar Servicio"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Dialog para Editar Servicio (Administrador) */}
      <Dialog open={Boolean(editingService)} onOpenChange={(open) => {
        if (!open) {
          setEditingService(null);
          setFormError(null);
          setEditImageFile(null);
        }
      }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">Editar Servicio</DialogTitle>
            <DialogDescription>
              Modifica la información del servicio. Al guardar se actualizará en la API.
            </DialogDescription>
          </DialogHeader>

          {editingService && (
            <form onSubmit={handleSubmitEdit(onSubmitEdit)} className="space-y-4 py-2" noValidate>
              <div>
                <label htmlFor="edit-serv-nombre" className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre del servicio: <RequiredMark value={editValues.nombre} />
                </label>
                <Input
                  id="edit-serv-nombre"
                  type="text"
                  placeholder="Ej. Entrenamiento Funcional"
                  {...registerEdit("nombre", {
                    required: "El nombre del servicio es obligatorio",
                    minLength: {
                      value: 3,
                      message: "Debe tener al menos 3 caracteres",
                    },
                    maxLength: {
                      value: 120,
                      message: "No puede exceder 120 caracteres",
                    },
                  })}
                />
                {errorsEdit.nombre && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.nombre.message}</p>
                )}
              </div>

              <div>
                  <label htmlFor="edit-serv-especialidad" className="block text-sm font-medium text-gray-700 mb-1">
                    Especialidad: <RequiredMark value={editValues.especialidadId} />
                  </label>
                  <select
                    id="edit-serv-especialidad"
                    className="flex h-9 w-full rounded-md border border-gray-300 bg-white px-3 py-1 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600 cursor-pointer"
                    disabled={specialties.length === 0}
                    {...registerEdit("especialidadId", {
                      required: "La especialidad es obligatoria",
                    })}
                  >
                    <option value="">{specialties.length ? "Selecciona una especialidad" : "No hay especialidades disponibles"}</option>
                    {specialties.map((spec) => (
                      <option key={spec.id} value={spec.id}>
                        {spec.nombre}
                      </option>
                    ))}
                  </select>
                  {specialtiesError && (
                    <p className="text-xs text-amber-700 mt-1" role="status">{specialtiesError}</p>
                  )}
                  {errorsEdit.especialidadId && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.especialidadId.message}</p>
                  )}
                </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-serv-precio" className="block text-sm font-medium text-gray-700 mb-1">
                    Precio base ($): <RequiredMark value={editValues.precio} />
                  </label>
                  <Input
                    id="edit-serv-precio"
                    type="number"
                    step="0.01"
                    placeholder="Ej. 15000"
                    {...registerEdit("precio", {
                      required: "El precio es obligatorio",
                      min: {
                        value: 0.01,
                        message: "El precio debe ser mayor a 0",
                      },
                      max: {
                        value: 99999999.99,
                        message: "El precio excede el límite permitido",
                      },
                    })}
                  />
                  {errorsEdit.precio && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.precio.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="edit-serv-duracion" className="block text-sm font-medium text-gray-700 mb-1">
                    Duración (minutos): <RequiredMark value={editValues.duracion} />
                  </label>
                  <Input
                    id="edit-serv-duracion"
                    type="number"
                    placeholder="Ej. 60"
                    {...registerEdit("duracion", {
                      required: "La duración es obligatoria",
                      min: {
                        value: 15,
                        message: "La duración mínima es de 15 minutos",
                      },
                      max: {
                        value: 480,
                        message: "La duración máxima es de 480 minutos",
                      },
                    })}
                  />
                  {errorsEdit.duracion && (
                    <p className="text-xs text-red-600 mt-1">{errorsEdit.duracion.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="edit-serv-descripcion" className="block text-sm font-medium text-gray-700 mb-1">
                  Descripción: <RequiredMark value={editValues.descripcion} />
                </label>
                <textarea
                  id="edit-serv-descripcion"
                  rows={3}
                  placeholder="Describe los objetivos y detalles de la sesión..."
                  className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-600"
                  {...registerEdit("descripcion", {
                    required: "La descripción es obligatoria",
                    minLength: {
                      value: 10,
                      message: "La descripción debe tener al menos 10 caracteres",
                    },
                    maxLength: {
                      value: 500,
                      message: "La descripción no puede exceder 500 caracteres",
                    },
                  })}
                />
                {errorsEdit.descripcion && (
                  <p className="text-xs text-red-600 mt-1">{errorsEdit.descripcion.message}</p>
                )}
              </div>

              {/* Componente reutilizable de carga de imagen */}
              <div>
                <Controller
                  name="imagen"
                  control={controlEdit}
                  render={({ field }) => (
                    <ImageUpload
                      id="edit-service-image"
                      label="Fotografía ilustrativa del servicio"
                      value={field.value}
                      maxSizeMB={2}
                      onChange={(file, previewUrl) => {
                        setEditImageFile(file);
                        field.onChange(previewUrl);
                      }}
                    />
                  )}
                />
              </div>

              {formError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{formError}</AlertDescription>
                </Alert>
              )}

              <DialogFooter className="pt-4 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={() => setEditingService(null)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting || specialties.length === 0}>
                  {isSubmitting ? "Actualizando..." : "Actualizar Servicio"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <DataStatus
        loading={loading}
        error={error}
        empty={services.length === 0}
        loadingMessage="Cargando servicios..."
        emptyMessage="No hay servicios disponibles en este momento."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const title =
              service.nombre ||
              service.name ||
              service.titulo ||
              service.title ||
              "Servicio sin nombre";
            const description = service.descripcion || service.description;
            const price = service.precioBase ?? service.precio ?? service.price;
            const duration = service.duracionMinutos ?? service.duracion ?? service.duration;
            const category = service.especialidad?.nombre || service.categoria;

            const isServiceActive = service.activo !== false;
            const isTogglingThis = statusLoadingId === (service.id || service._id);

            return (
              <Card
                key={service.id || service._id || index}
                className={`flex flex-col justify-between hover:shadow-md transition-shadow ${
                  !isServiceActive ? "opacity-75 bg-gray-50 border-dashed" : ""
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">
                      {title}
                    </CardTitle>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isServiceActive ? (
                        <Badge variant="success" className="text-[10px]">
                          Activo
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="text-[10px]">
                          Inactivo
                        </Badge>
                      )}
                      {category && (
                        <Badge variant="info">
                          {category}
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  {description && (
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {description}
                    </p>
                  )}

                  <div className="space-y-1.5 pt-2 border-t border-gray-100 text-sm">
                    {price !== undefined && (
                      <div className="flex items-center justify-between text-gray-600">
                        <span className="flex items-center gap-1 text-xs">
                          <DollarSign className="w-3.5 h-3.5 text-gray-400" />
                          Precio
                        </span>
                        <span className="font-bold text-indigo-600 text-base">
                          ${Number(price).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {duration !== undefined && (
                      <div className="flex items-center justify-between text-gray-600">
                        <span className="flex items-center gap-1 text-xs">
                          <Clock className="w-3.5 h-3.5 text-gray-400" />
                          Duración
                        </span>
                        <span className="font-medium text-gray-700">
                          {duration} min
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="pt-2 border-t border-gray-100 flex flex-col gap-2">
                  <div className="flex w-full gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setSelectedService(service)}
                    >
                      <Eye className="w-4 h-4 mr-1.5" />
                      Vista rápida
                    </Button>
                    <Button
                      asChild
                      size="sm"
                      className="flex-1"
                    >
                      <Link to={`/services/${service.id || service._id || index + 1}`}>
                        <ExternalLink className="w-4 h-4 mr-1.5" />
                        Detalle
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
                        onClick={() => handleOpenEdit(service)}
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        Editar
                      </Button>
                      <Button
                        type="button"
                        variant={isServiceActive ? "outline" : "default"}
                        size="sm"
                        className={`flex-1 text-xs ${
                          isServiceActive
                            ? "text-red-600 border-red-200 hover:bg-red-50"
                            : "bg-green-600 hover:bg-green-700 text-white"
                        }`}
                        disabled={isTogglingThis}
                        onClick={(e) => handleToggleStatus(service, e)}
                      >
                        {isServiceActive ? (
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

      {/* Modal Dialog para vista de detalle del servicio */}
      <Dialog
        open={Boolean(selectedService)}
        onOpenChange={(open) => !open && setSelectedService(null)}
      >
        {selectedService && (
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between gap-2 pr-6">
                <DialogTitle className="text-xl">
                  {selectedService.nombre ||
                    selectedService.name ||
                    selectedService.titulo ||
                    selectedService.title ||
                    "Detalle del Servicio"}
                </DialogTitle>
                {selectedService.categoria && (
                  <Badge variant="info">
                    {selectedService.categoria}
                  </Badge>
                )}
              </div>
              <DialogDescription>
                Información detallada y configuración multimedia del servicio.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2">
              {(selectedService.descripcion || selectedService.description) && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
                    Descripción
                  </h4>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    {selectedService.descripcion || selectedService.description}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Precio por sesión</span>
                  <span className="text-lg font-bold text-indigo-600">
                    ${Number(selectedService.precioBase ?? selectedService.precio ?? selectedService.price ?? 0).toLocaleString()}
                  </span>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <span className="text-xs text-gray-500 block">Duración estimada</span>
                  <span className="text-lg font-semibold text-gray-800">
                    {selectedService.duracionMinutos ?? selectedService.duracion ?? selectedService.duration ?? "--"} min
                  </span>
                </div>
              </div>

              {/* Componente reutilizable de carga y vista previa de imagen */}
              <div className="pt-2 border-t border-gray-100">
                <ImageUpload
                  id={`service-image-${selectedService.id || "preview"}`}
                  label="Fotografía ilustrativa del servicio"
                  value={
                    selectedService.imagen
                      ? `http://localhost:3000/images/download/${selectedService.imagen}`
                      : selectedService.imagenUrl || selectedService.image || null
                  }
                  disabled={true}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedService(null)}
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

export default Services;
